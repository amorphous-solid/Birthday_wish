import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ImageIcon } from 'lucide-react';

export default function PhotoModal({ memory, onClose }) {
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    if (!memory) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [memory, onClose]);

  const imgError = Boolean(memory?.src) && failedSrc === memory.src;
  const showPlaceholder = imgError || !memory?.src;

  return (
    <AnimatePresence>
      {memory && (
        <motion.div
          className="photo-modal__overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={memory.caption || 'Memory photo'}
        >
          <motion.div
            key={memory.id ?? memory.src ?? 'modal'}
            className="photo-modal__content"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="photo-modal__close"
              onClick={onClose}
              aria-label="Close photo modal"
            >
              <X size={24} strokeWidth={1.75} />
            </button>

            <div className="photo-modal__image-wrapper">
              {showPlaceholder ? (
                <div className="memory-card__placeholder" aria-hidden="true">
                  <ImageIcon size={56} strokeWidth={1.15} />
                </div>
              ) : (
                <img
                  src={memory.src}
                  alt={memory.caption || 'Memory'}
                  className="photo-modal__image"
                  onError={() => setFailedSrc(memory.src)}
                />
              )}
            </div>

            {memory.caption && (
              <p className="photo-modal__caption">{memory.caption}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
