import React, { useEffect, useState } from 'react';

const Background: React.FC = () => {
  const [leaves, setLeaves] = useState<Array<{id: number, left: number, delay: number, duration: number}>>([]);

  useEffect(() => {
    // Create static set of leaves
    const newLeaves = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100, // 0-100vw
      delay: Math.random() * 10, // 0-10s delay
      duration: 8 + Math.random() * 8 // 8-16s duration
    }));
    setLeaves(newLeaves);
  }, []);

  return (
    <>
      {leaves.map(leaf => (
        <div 
          key={leaf.id}
          className="leaf text-2xl opacity-20 dark:opacity-10"
          style={{
            left: `${leaf.left}%`,
            animationName: 'fall',
            animationDuration: `${leaf.duration}s`,
            animationDelay: `-${leaf.delay}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite'
          }}
        >
          {leaf.id % 2 === 0 ? '🍃' : '🍵'}
        </div>
      ))}
    </>
  );
};

export default Background;