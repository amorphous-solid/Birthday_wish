import { AnimatePresence, motion } from 'framer-motion';

/**
 * Full-screen cinematic radial wipe/fade transition overlay between scenes.
 *
 * @param {Object} props
 * @param {boolean} props.isActive - Controls visibility of the transition overlay.
 */
function SceneTransition({ isActive }) {
  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          key="scene-transition-overlay"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            pointerEvents: isActive ? 'all' : 'none',
            overflow: 'hidden',
            backgroundColor: '#090711',
          }}
        >
          {/* Radial gradient expanding smoothly from center */}
          <motion.div
            initial={{ scale: 0.15, opacity: 0 }}
            animate={{ scale: 1.6, opacity: 1 }}
            exit={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '150vmax',
              height: '150vmax',
              marginTop: '-75vmax',
              marginLeft: '-75vmax',
              borderRadius: '50%',
              background:
                'radial-gradient(circle at center, #171025 0%, #171025 28%, #090711 68%, #090711 100%)',
              boxShadow: 'inset 0 0 120px rgba(48, 32, 68, 0.45)',
              willChange: 'transform, opacity',
            }}
          />

          {/* Subtle central rose/gold atmospheric glow */}
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 0.55 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.37, 0, 0.63, 1] }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '50vmax',
              height: '50vmax',
              marginTop: '-25vmax',
              marginLeft: '-25vmax',
              borderRadius: '50%',
              background:
                'radial-gradient(circle at center, rgba(240, 182, 210, 0.16) 0%, rgba(232, 207, 147, 0.08) 35%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SceneTransition;
