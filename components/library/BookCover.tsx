import { useState } from 'react';

interface Props {
  src?: string | null;
  fallback?: string | null;
  title: string;
  author?: string;
  alt?: string;
  eager?: boolean;
}

/** Keep the artwork's aspect ratio; a failed remote edition never leaves a
 * broken-image icon or blank book. Only the selected 3D cover mounts eagerly. */
export function BookCover({ src, fallback, title, author, alt = '', eager = false }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const chosen = [src, fallback].find((url): url is string => !!url && !failed.includes(url));
  const reject = () => {
    if (chosen) setFailed((previous) => previous.includes(chosen) ? previous : [...previous, chosen]);
  };

  return (
    <span className="library-cover">
      {chosen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={chosen} src={chosen} alt={alt} loading={eager ? 'eager' : 'lazy'}
          decoding="async" draggable={false} onError={reject}
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth <= 1 || event.currentTarget.naturalHeight <= 1) reject();
          }}
        />
      ) : (
        <span className="library-cover-fallback" aria-label={alt || undefined}>
          <span>{title}</span><small>{author}</small>
        </span>
      )}
    </span>
  );
}
