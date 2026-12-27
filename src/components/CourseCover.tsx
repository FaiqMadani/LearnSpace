import { useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import { LearningCourse } from '../types/learning';

interface CourseCoverProps {
  course: LearningCourse;
  aspectClass?: string;
  className?: string;
}

function EditorialPlateSvg({
  variant = 'grid',
}: {
  variant?: LearningCourse['plateVariant'];
}) {
  if (variant === 'orbit') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        aria-hidden="true"
        fill="none"
      >
        <circle cx="200" cy="150" r="108" stroke="var(--plate-stroke)" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="200" cy="150" r="76" stroke="var(--plate-stroke)" strokeOpacity="0.3" strokeWidth="1" />
        <circle cx="200" cy="150" r="42" stroke="var(--plate-stroke)" strokeOpacity="0.5" strokeWidth="1.25" />
        <line x1="56" y1="150" x2="344" y2="150" stroke="var(--plate-stroke)" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="200" y1="30" x2="200" y2="270" stroke="var(--plate-stroke)" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="254" cy="96" r="5" fill="var(--plate-stroke)" fillOpacity="0.72" />
        <circle cx="138" cy="194" r="4" fill="var(--plate-stroke)" fillOpacity="0.45" />
      </svg>
    );
  }

  if (variant === 'lines') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        aria-hidden="true"
        fill="none"
      >
        {[70, 96, 122, 148, 174, 200, 226].map((y, idx) => (
          <line
            key={y}
            x1="64"
            y1={y}
            x2={idx === 0 ? 220 : idx === 6 ? 248 : 336}
            y2={y}
            stroke="var(--plate-stroke)"
            strokeOpacity={idx === 0 ? 0.55 : idx % 2 === 0 ? 0.28 : 0.16}
            strokeWidth={idx === 0 ? 2.5 : 1}
          />
        ))}
        <rect
          x="52"
          y="46"
          width="296"
          height="208"
          stroke="var(--plate-stroke)"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (variant === 'steps') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        aria-hidden="true"
        fill="none"
      >
        <line x1="60" y1="230" x2="340" y2="230" stroke="var(--plate-stroke)" strokeOpacity="0.26" strokeWidth="1" />
        <rect x="86" y="176" width="46" height="54" fill="var(--plate-stroke)" fillOpacity="0.14" stroke="var(--plate-stroke)" strokeOpacity="0.3" />
        <rect x="148" y="142" width="46" height="88" fill="var(--plate-stroke)" fillOpacity="0.2" stroke="var(--plate-stroke)" strokeOpacity="0.36" />
        <rect x="210" y="108" width="46" height="122" fill="var(--plate-stroke)" fillOpacity="0.28" stroke="var(--plate-stroke)" strokeOpacity="0.46" />
        <rect x="272" y="74" width="46" height="156" fill="var(--plate-stroke)" fillOpacity="0.38" stroke="var(--plate-stroke)" strokeOpacity="0.56" />
      </svg>
    );
  }

  if (variant === 'compass') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        aria-hidden="true"
        fill="none"
      >
        <circle cx="200" cy="150" r="96" stroke="var(--plate-stroke)" strokeOpacity="0.26" strokeWidth="1" />
        <circle cx="200" cy="150" r="68" stroke="var(--plate-stroke)" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 6" />
        <path d="M200 44 L214 150 L200 256 L186 150 Z" stroke="var(--plate-stroke)" strokeOpacity="0.5" strokeWidth="1" fill="var(--plate-stroke)" fillOpacity="0.14" />
        <path d="M94 150 L200 138 L306 150 L200 162 Z" stroke="var(--plate-stroke)" strokeOpacity="0.3" strokeWidth="1" />
        <circle cx="200" cy="150" r="4" fill="var(--plate-stroke)" fillOpacity="0.72" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full"
      aria-hidden="true"
      fill="none"
    >
      {[80, 120, 160, 200, 240, 280, 320].map((x) => (
        <line
          key={`v-${x}`}
          x1={x}
          y1="44"
          x2={x}
          y2="256"
          stroke="var(--plate-stroke)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      ))}
      {[74, 114, 154, 194, 234].map((y) => (
        <line
          key={`h-${y}`}
          x1="56"
          y1={y}
          x2="344"
          y2={y}
          stroke="var(--plate-stroke)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
      ))}
      <rect x="80" y="74" width="120" height="80" fill="var(--plate-stroke)" fillOpacity="0.14" stroke="var(--plate-stroke)" strokeOpacity="0.4" />
      <rect x="200" y="154" width="80" height="40" fill="var(--plate-stroke)" fillOpacity="0.24" stroke="var(--plate-stroke)" strokeOpacity="0.5" />
    </svg>
  );
}

export function CourseCover({
  course,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: CourseCoverProps) {
  const [imageError, setImageError] = useState(false);
  const category = CATEGORY_MAP[course.categoryId];
  const plateTone = category?.plateTone ?? 'var(--plate-tech)';

  if (course.coverImage && !imageError) {
    return (
      <div
        className={`relative overflow-hidden bg-[var(--bg-image-fallback)] ${aspectClass} ${className}`}
      >
        <img
          src={course.coverImage}
          alt={`Ilustrasi materi ${course.title}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] dark:brightness-[0.92]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border border-[var(--border-line)] ${aspectClass} ${className}`}
      style={{ backgroundColor: plateTone }}
    >
      <div className="pointer-events-none absolute inset-0">
        <EditorialPlateSvg variant={course.plateVariant} />
      </div>
      <div className="relative z-10 flex h-full flex-col justify-between p-5">
        <span className="text-xs font-medium tracking-wide text-[var(--accent-text)]">
          {course.plateCaption}
        </span>
        <p className="font-display max-w-[18ch] text-xl leading-snug font-medium text-[var(--text-ink)] sm:text-[22px]">
          {course.title}
        </p>
      </div>
    </div>
  );
}
