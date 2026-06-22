import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface AnimatedSectionProps {
  children: React.ReactNode
  delay?: number
  className?: string
  yOffset?: number
}

export const AnimatedSection: React.FC<AnimatedSectionProps> = ({ 
  children, 
  delay = 0, 
  className = '',
  yOffset = 24
}) => {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={{ 
        opacity: 0, 
        y: shouldReduceMotion ? 0 : yOffset 
      }}
      whileInView={{ 
        opacity: 1, 
        y: 0 
      }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ 
        duration: 0.5, 
        delay: shouldReduceMotion ? 0 : delay,
        ease: 'easeOut'
      }}
    >
      {children}
    </motion.div>
  )
}
