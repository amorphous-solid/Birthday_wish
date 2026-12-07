import { useState } from 'react';
import { motion } from 'framer-motion';
import { ImageIcon } from 'lucide-react';

const cardVariants = {
  hidden: (rotate) => ({
    opacity: 0,
    y: 36,
    scale: 0.96,
    rotate,
  }),
  visible: (rotate) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    rotate,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

export default function MemoryCard({ memory, onClick, index }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!memory) return null;

  const rotation = typeof memory.rotate === 'number' ? memory.rotate : 0;
  const imgError = Boolean(memory.src) && failedSrc === memory.src;
  const showPlaceholder = imgError || !memory.src;

  const handleActivate = () => {
    if (onClick) {
      onClick(memory);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleActivate();
    }
  };

  return (
    <motion.div
      className="memory-card"
      custom={rotation}
      variants={cardVariants}
      whileHover={{
        scale: 1.03,
        transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
      }}
      whileTap={{ scale: 0.99 }}
      onClick={handleActivate}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={
        memory.caption
          ? `View memory: ${memory.caption}`
          : `View memory ${index + 1}`
      }
    >
      <div className="memory-card__image-wrapper">
        {showPlaceholder ? (
          <div className="memory-card__placeholder" aria-hidden="true">
            <ImageIcon size={36} strokeWidth={1.25} />
          </div>
        ) : (
          <img
            src={memory.src}
            alt={memory.caption || `Memory ${index + 1}`}
            className="memory-card__image"
            loading="lazy"
            onError={() => setFailedSrc(memory.src)}
          />
        )}
      </div>
      {memory.caption && (
        <p className="memory-card__caption">{memory.caption}</p>
      )}
    </motion.div>
  );
}
