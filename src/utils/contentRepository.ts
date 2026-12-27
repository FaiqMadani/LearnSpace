import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CATEGORIES } from '../data/categories';
import { COURSES } from '../data/courses';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  Category,
  LearningCourse,
  ManagedCategory,
  ManagedMaterial,
  ManagedQuestion,
  ManagedQuiz,
  PublishStatus,
  QuizOptionKey,
  UserProfile,
} from '../types/learning';
import { isSafeMediaUrl, slugifyId } from './authValidation';
import { blocksToMarkdown, parseMarkdownToBlocks } from './contentParser';

function formatTs(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function formatDisplayDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Terbaru';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

// --- Mappers for Existing Portal Components ---
export function managedCategoryToCategory(cat: ManagedCategory): Category {
  return {
    id: cat.categoryId,
    name: cat.name,
    shortName: cat.name.length > 20 ? cat.name.split(' ')[0] : cat.name,
    description: cat.description,
    coverImage: isSafeMediaUrl(cat.image) ? cat.image : '',
    plateTone: 'var(--plate-tech)',
  };
}

export function managedMaterialToCourse(
  mat: ManagedMaterial,
  categoryName?: string,
): LearningCourse {
  const staticMatch = COURSES.find((c) => c.id === mat.materialId);
  const seededSnapshot = staticMatch
    ? blocksToMarkdown(staticMatch.chapters[0]?.blocks ?? []).trim()
    : '';
  const isUnmodifiedSeededContent =
    Boolean(staticMatch) &&
    seededSnapshot.length > 0 &&
    mat.content.trim() === seededSnapshot;

  if (staticMatch && isUnmodifiedSeededContent) {
    return {
      ...staticMatch,
      title: mat.title || staticMatch.title,
      subtitle: mat.description || staticMatch.subtitle,
      categoryId: mat.categoryId || staticMatch.categoryId,
      coverImage:
        isSafeMediaUrl(mat.thumbnail) && mat.thumbnail.trim()
          ? mat.thumbnail.trim()
          : staticMatch.coverImage,
      plateCaption: categoryName ?? staticMatch.plateCaption,
      source: 'firestore',
      status: mat.status,
    };
  }

  const blocks = parseMarkdownToBlocks(mat.content);
  return {
    id: mat.materialId,
    title: mat.title,
    subtitle: mat.description,
    categoryId: mat.categoryId,
    level: staticMatch?.level ?? 'Pemula',
    author: staticMatch?.author ?? 'Tim LearnSpace',
    authorRole: staticMatch?.authorRole ?? 'Kurator Materi',
    updatedAt: formatDisplayDate(mat.updatedAt),
    updatedOrder: staticMatch?.updatedOrder ?? (new Date(mat.updatedAt).getTime() || Date.now()),
    featured: staticMatch?.featured ?? mat.status === 'published',
    coverImage:
      isSafeMediaUrl(mat.thumbnail) && mat.thumbnail.trim()
        ? mat.thumbnail.trim()
        : staticMatch?.coverImage,
    plateVariant: staticMatch?.plateVariant ?? 'grid',
    plateCaption: categoryName ?? 'Materi Pembelajaran',
    description: [mat.description],
    outcomes: staticMatch?.outcomes ?? [
      'Memahami konsep inti materi secara terstruktur.',
      'Menguji pemahaman melalui fitur Interactive Quiz.',
    ],
    audience: staticMatch?.audience ?? 'Siswa, mahasiswa, dan masyarakat umum.',
    source: 'firestore',
    estimatedDurationOverride: mat.estimatedDuration,
    status: mat.status,
    chapters: [
      {
        id: 'bab-utama',
        order: 1,
        title: mat.title,
        summary: mat.description.slice(0, 140),
        durationMinutes: Math.max(1, Math.round(mat.estimatedDuration)),
        blocks,
      },
    ],
  };
}

// --- Categories ---
export async function fetchCategories(): Promise<ManagedCategory[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(50)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          categoryId: String(data.categoryId ?? d.id),
          name: String(data.name ?? ''),
          description: String(data.description ?? ''),
          image: String(data.image ?? ''),
          createdAt: formatTs(data.createdAt),
          updatedAt: formatTs(data.updatedAt),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function saveCategory(params: {
  categoryId?: string;
  name: string;
  description: string;
  image: string;
}): Promise<ManagedCategory> {
  const cleanName = params.name.trim().slice(0, 80);
  const cleanDesc = params.description.trim().slice(0, 400);
  const cleanImage = params.image.trim().slice(0, 500);

  if (cleanName.length < 2) throw new Error('Nama kategori minimal 2 karakter.');
  if (cleanDesc.length < 5) throw new Error('Deskripsi kategori minimal 5 karakter.');
  if (!isSafeMediaUrl(cleanImage)) {
    throw new Error('URL gambar kategori harus menggunakan http(s):// atau path lokal /.');
  }

  const isUpdate = Boolean(params.categoryId);
  const id = params.categoryId ? params.categoryId : slugifyId(cleanName, 'cat');
  const ref = doc(db, 'categories', id);
  const path = `categories/${id}`;

  try {
    if (isUpdate) {
      await updateDoc(ref, {
        name: cleanName,
        description: cleanDesc,
        image: cleanImage,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = await getDoc(ref);
      const finalId = existing.exists() ? `${id}-${Date.now().toString(36)}` : id;
      await setDoc(doc(db, 'categories', finalId), {
        categoryId: finalId,
        name: cleanName,
        description: cleanDesc,
        image: cleanImage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const now = new Date().toISOString();
      return {
        categoryId: finalId,
        name: cleanName,
        description: cleanDesc,
        image: cleanImage,
        createdAt: now,
        updatedAt: now,
      };
    }

    const now = new Date().toISOString();
    return {
      categoryId: id,
      name: cleanName,
      description: cleanDesc,
      image: cleanImage,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteCategorySafe(categoryId: string): Promise<void> {
  // Enforce relational integrity: block deletion if any material references this category
  const refCheck = await getDocs(
    query(collection(db, 'materials'), where('categoryId', '==', categoryId), limit(1)),
  );
  if (!refCheck.empty) {
    throw new Error(
      'Kategori masih digunakan oleh materi pembelajaran. Pindahkan atau hapus materi terkait terlebih dahulu.',
    );
  }

  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

// --- Materials ---
export async function fetchPublishedMaterials(): Promise<ManagedMaterial[]> {
  try {
    const q = query(
      collection(db, 'materials'),
      where('status', '==', 'published'),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          materialId: String(data.materialId ?? d.id),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          categoryId: String(data.categoryId ?? ''),
          thumbnail: String(data.thumbnail ?? ''),
          content: String(data.content ?? ''),
          estimatedDuration: Number(data.estimatedDuration ?? 10),
          status: (data.status === 'draft' ? 'draft' : 'published') as PublishStatus,
          createdAt: formatTs(data.createdAt),
          updatedAt: formatTs(data.updatedAt),
          createdBy: String(data.createdBy ?? ''),
        };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'materials');
  }
}

export async function fetchAllMaterialsAdmin(): Promise<ManagedMaterial[]> {
  try {
    const snap = await getDocs(query(collection(db, 'materials'), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          materialId: String(data.materialId ?? d.id),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          categoryId: String(data.categoryId ?? ''),
          thumbnail: String(data.thumbnail ?? ''),
          content: String(data.content ?? ''),
          estimatedDuration: Number(data.estimatedDuration ?? 10),
          status: (data.status === 'draft' ? 'draft' : 'published') as PublishStatus,
          createdAt: formatTs(data.createdAt),
          updatedAt: formatTs(data.updatedAt),
          createdBy: String(data.createdBy ?? ''),
        };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'materials');
  }
}

export async function saveMaterial(params: {
  materialId?: string;
  title: string;
  description: string;
  categoryId: string;
  thumbnail: string;
  content: string;
  estimatedDuration: number;
  status: PublishStatus;
  createdBy: string;
}): Promise<ManagedMaterial> {
  const cleanTitle = params.title.trim().slice(0, 160);
  const cleanDesc = params.description.trim().slice(0, 1000);
  const cleanThumb = params.thumbnail.trim().slice(0, 500);
  const cleanContent = params.content.trim().slice(0, 40000);
  const duration = Math.min(600, Math.max(1, Math.round(params.estimatedDuration || 10)));

  if (cleanTitle.length < 3) throw new Error('Judul materi minimal 3 karakter.');
  if (cleanDesc.length < 10) throw new Error('Deskripsi materi minimal 10 karakter.');
  if (!params.categoryId) throw new Error('Pilih kategori untuk materi ini.');
  if (!isSafeMediaUrl(cleanThumb)) {
    throw new Error('URL thumbnail harus menggunakan http(s):// atau path lokal /.');
  }
  if (cleanContent.length < 20) throw new Error('Konten materi minimal 20 karakter.');

  const isUpdate = Boolean(params.materialId);
  const id = params.materialId ? params.materialId : slugifyId(cleanTitle, 'mat');

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'materials', id), {
        title: cleanTitle,
        description: cleanDesc,
        categoryId: params.categoryId,
        thumbnail: cleanThumb,
        content: cleanContent,
        estimatedDuration: duration,
        status: params.status,
        updatedAt: serverTimestamp(),
      });
      const now = new Date().toISOString();
      return {
        materialId: id,
        title: cleanTitle,
        description: cleanDesc,
        categoryId: params.categoryId,
        thumbnail: cleanThumb,
        content: cleanContent,
        estimatedDuration: duration,
        status: params.status,
        createdAt: now,
        updatedAt: now,
        createdBy: params.createdBy,
      };
    }

    const existing = await getDoc(doc(db, 'materials', id));
    const finalId = existing.exists() ? `${id}-${Date.now().toString(36)}` : id;
    await setDoc(doc(db, 'materials', finalId), {
      materialId: finalId,
      title: cleanTitle,
      description: cleanDesc,
      categoryId: params.categoryId,
      thumbnail: cleanThumb,
      content: cleanContent,
      estimatedDuration: duration,
      status: params.status,
      createdBy: params.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      materialId: finalId,
      title: cleanTitle,
      description: cleanDesc,
      categoryId: params.categoryId,
      thumbnail: cleanThumb,
      content: cleanContent,
      estimatedDuration: duration,
      status: params.status,
      createdAt: now,
      updatedAt: now,
      createdBy: params.createdBy,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `materials/${id}`,
    );
  }
}

export async function deleteMaterial(materialId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'materials', materialId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `materials/${materialId}`);
  }
}

// --- Quizzes Admin CRUD ---
export async function fetchAllQuizzesAdmin(): Promise<ManagedQuiz[]> {
  try {
    const snap = await getDocs(query(collection(db, 'quizzes'), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        const isPub =
          typeof data.status === 'string'
            ? data.status === 'published'
            : Boolean(data.isPublished);
        return {
          quizId: String(data.quizId ?? d.id),
          title: String(data.title ?? ''),
          description: String(data.description ?? ''),
          materialId: String(data.materialId ?? ''),
          category: typeof data.category === 'string' ? data.category : undefined,
          duration: Number(data.duration ?? 10),
          totalQuestions: Number(data.totalQuestions ?? 0),
          status: (isPub ? 'published' : 'draft') as PublishStatus,
          isPublished: isPub,
          createdAt: formatTs(data.createdAt),
          updatedAt: data.updatedAt ? formatTs(data.updatedAt) : undefined,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quizzes');
  }
}

export async function saveQuiz(params: {
  quizId?: string;
  title: string;
  description: string;
  materialId: string;
  duration: number;
  status: PublishStatus;
  totalQuestions?: number;
}): Promise<ManagedQuiz> {
  const cleanTitle = params.title.trim().slice(0, 160);
  const cleanDesc = params.description.trim().slice(0, 600);
  const cleanMaterialId = params.materialId.trim().slice(0, 128);
  const duration = Math.min(180, Math.max(1, Math.round(params.duration || 10)));
  const isPublished = params.status === 'published';

  if (cleanTitle.length < 3) throw new Error('Judul kuis minimal 3 karakter.');
  if (cleanDesc.length < 5) throw new Error('Deskripsi kuis minimal 5 karakter.');

  const isUpdate = Boolean(params.quizId);
  const id = params.quizId ? params.quizId : slugifyId(cleanTitle, 'quiz');

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'quizzes', id), {
        title: cleanTitle,
        description: cleanDesc,
        materialId: cleanMaterialId,
        duration,
        status: params.status,
        isPublished,
        updatedAt: serverTimestamp(),
      });
      return {
        quizId: id,
        title: cleanTitle,
        description: cleanDesc,
        materialId: cleanMaterialId,
        duration,
        totalQuestions: params.totalQuestions ?? 0,
        status: params.status,
        isPublished,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    const existing = await getDoc(doc(db, 'quizzes', id));
    const finalId = existing.exists() ? `${id}-${Date.now().toString(36)}` : id;
    await setDoc(doc(db, 'quizzes', finalId), {
      quizId: finalId,
      title: cleanTitle,
      description: cleanDesc,
      materialId: cleanMaterialId,
      category: 'Umum',
      duration,
      totalQuestions: 0,
      status: params.status,
      isPublished,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      quizId: finalId,
      title: cleanTitle,
      description: cleanDesc,
      materialId: cleanMaterialId,
      duration,
      totalQuestions: 0,
      status: params.status,
      isPublished,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `quizzes/${id}`,
    );
  }
}

export async function deleteQuizWithQuestions(quizId: string): Promise<void> {
  try {
    const qSnap = await getDocs(
      query(collection(db, 'questions'), where('quizId', '==', quizId), limit(50)),
    );
    const batch = writeBatch(db);
    for (const d of qSnap.docs) {
      batch.delete(d.ref);
      batch.delete(doc(db, 'question_answers', d.id));
    }
    batch.delete(doc(db, 'quizzes', quizId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `quizzes/${quizId}`);
  }
}

// --- Questions Admin CRUD (atomic split between questions + question_answers) ---
export async function fetchQuestionsWithAnswersAdmin(
  quizId: string,
): Promise<ManagedQuestion[]> {
  try {
    const [qSnap, aSnap] = await Promise.all([
      getDocs(query(collection(db, 'questions'), where('quizId', '==', quizId), limit(50))),
      getDocs(
        query(collection(db, 'question_answers'), where('quizId', '==', quizId), limit(50)),
      ),
    ]);

    const answerMap = new Map<
      string,
      { correctAnswer: QuizOptionKey; explanation: string }
    >();
    aSnap.docs.forEach((d) => {
      const data = d.data();
      answerMap.set(d.id, {
        correctAnswer: (data.correctAnswer as QuizOptionKey) ?? 'A',
        explanation: String(data.explanation ?? ''),
      });
    });

    return qSnap.docs
      .map((d) => {
        const data = d.data();
        const ans = answerMap.get(d.id);
        const rawOpts = (data.options ?? {}) as Partial<Record<QuizOptionKey, string>>;
        return {
          questionId: String(data.questionId ?? d.id),
          quizId: String(data.quizId ?? quizId),
          order: Number(data.order ?? 1),
          topic: String(data.topic ?? 'Umum'),
          questionText: String(data.questionText ?? ''),
          options: {
            A: String(rawOpts.A ?? ''),
            B: String(rawOpts.B ?? ''),
            C: String(rawOpts.C ?? ''),
            D: String(rawOpts.D ?? ''),
          },
          score: Number(data.score ?? 20),
          isPublished: Boolean(data.isPublished),
          createdAt: formatTs(data.createdAt),
          correctAnswer: ans?.correctAnswer,
          explanation: ans?.explanation,
        };
      })
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'questions');
  }
}

export async function saveQuestionWithAnswer(params: {
  questionId?: string;
  quizId: string;
  order: number;
  topic: string;
  questionText: string;
  options: Record<QuizOptionKey, string>;
  correctAnswer: QuizOptionKey;
  explanation: string;
  score: number;
  isPublished: boolean;
}): Promise<ManagedQuestion> {
  const cleanText = params.questionText.trim().slice(0, 500);
  const cleanTopic = (params.topic.trim() || 'Umum').slice(0, 80);
  const cleanExplanation = params.explanation.trim().slice(0, 600);
  const cleanScore = Math.min(100, Math.max(1, Math.round(params.score || 20)));
  const cleanOrder = Math.min(50, Math.max(1, Math.round(params.order || 1)));
  const cleanOpts: Record<QuizOptionKey, string> = {
    A: params.options.A.trim().slice(0, 240),
    B: params.options.B.trim().slice(0, 240),
    C: params.options.C.trim().slice(0, 240),
    D: params.options.D.trim().slice(0, 240),
  };

  if (cleanText.length < 5) throw new Error('Teks pertanyaan minimal 5 karakter.');
  if (!cleanOpts.A || !cleanOpts.B || !cleanOpts.C || !cleanOpts.D) {
    throw new Error('Seluruh pilihan jawaban (A, B, C, dan D) wajib diisi.');
  }
  if (cleanExplanation.length < 5) {
    throw new Error('Penjelasan jawaban minimal 5 karakter.');
  }

  const isUpdate = Boolean(params.questionId);
  const qId = params.questionId
    ? params.questionId
    : `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  try {
    const batch = writeBatch(db);
    if (isUpdate) {
      batch.update(doc(db, 'questions', qId), {
        order: cleanOrder,
        topic: cleanTopic,
        questionText: cleanText,
        options: cleanOpts,
        score: cleanScore,
        isPublished: params.isPublished,
      });
      batch.set(doc(db, 'question_answers', qId), {
        questionId: qId,
        quizId: params.quizId,
        correctAnswer: params.correctAnswer,
        explanation: cleanExplanation,
      });
      await batch.commit();
    } else {
      batch.set(doc(db, 'questions', qId), {
        questionId: qId,
        quizId: params.quizId,
        order: cleanOrder,
        topic: cleanTopic,
        questionText: cleanText,
        options: cleanOpts,
        score: cleanScore,
        isPublished: params.isPublished,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'question_answers', qId), {
        questionId: qId,
        quizId: params.quizId,
        correctAnswer: params.correctAnswer,
        explanation: cleanExplanation,
      });
      await batch.commit();

      // Update cached totalQuestions on parent quiz
      const countSnap = await getDocs(
        query(collection(db, 'questions'), where('quizId', '==', params.quizId), limit(50)),
      );
      await updateDoc(doc(db, 'quizzes', params.quizId), {
        totalQuestions: countSnap.size,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      questionId: qId,
      quizId: params.quizId,
      order: cleanOrder,
      topic: cleanTopic,
      questionText: cleanText,
      options: cleanOpts,
      score: cleanScore,
      isPublished: params.isPublished,
      createdAt: new Date().toISOString(),
      correctAnswer: params.correctAnswer,
      explanation: cleanExplanation,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `questions/${qId}`,
    );
  }
}

export async function deleteQuestionWithAnswer(
  quizId: string,
  questionId: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'questions', questionId));
    batch.delete(doc(db, 'question_answers', questionId));
    await batch.commit();

    const countSnap = await getDocs(
      query(collection(db, 'questions'), where('quizId', '==', quizId), limit(50)),
    );
    await updateDoc(doc(db, 'quizzes', quizId), {
      totalQuestions: countSnap.size,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `questions/${questionId}`);
  }
}

// --- Admin Users & Role Management ---
export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid ?? d.id),
          name: String(data.name ?? 'Pengguna'),
          email: String(data.email ?? ''),
          role: (data.role === 'ADMIN' ? 'ADMIN' : 'USER') as 'USER' | 'ADMIN',
          createdAt: formatTs(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserRoleAdmin(
  targetUid: string,
  newRole: 'USER' | 'ADMIN',
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', targetUid), { role: newRole });
    if (newRole === 'ADMIN') {
      batch.set(doc(db, 'admins', targetUid), { uid: targetUid });
    } else {
      batch.delete(doc(db, 'admins', targetUid));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

// --- One-Click Starter Seed (Admin Only, Guarded Against Duplicates) ---
export async function seedInitialPortalDataToFirestore(
  adminUid: string,
): Promise<{ categoriesSeeded: number; materialsSeeded: number }> {
  let categoriesSeeded = 0;
  let materialsSeeded = 0;

  try {
    const catBatch = writeBatch(db);
    for (const cat of CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        catBatch.set(ref, {
          categoryId: cat.id,
          name: cat.name,
          description: cat.description,
          image: cat.coverImage,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        categoriesSeeded += 1;
      }
    }
    if (categoriesSeeded > 0) {
      await catBatch.commit();
    }

    const matBatch = writeBatch(db);
    for (const course of COURSES.slice(0, 3)) {
      const ref = doc(db, 'materials', course.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        const md = blocksToMarkdown(course.chapters[0]?.blocks ?? []);
        const totalDuration = course.chapters.reduce(
          (sum, ch) => sum + ch.durationMinutes,
          0,
        );
        matBatch.set(ref, {
          materialId: course.id,
          title: course.title,
          description: course.subtitle,
          categoryId: course.categoryId,
          thumbnail: course.coverImage ?? '',
          content: md.length >= 20 ? md : `${course.subtitle}\n\n${course.description.join('\n\n')}`,
          estimatedDuration: Math.max(1, totalDuration),
          status: 'published',
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        materialsSeeded += 1;
      }
    }
    if (materialsSeeded > 0) {
      await matBatch.commit();
    }

    return { categoriesSeeded, materialsSeeded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}
