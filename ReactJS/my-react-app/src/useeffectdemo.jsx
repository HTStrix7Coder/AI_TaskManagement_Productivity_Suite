// UseEffectDemo.js
import React, { useState, useEffect } from 'react';

function UseEffectDemo() {
  const [count, setCount] = useState(0);

  // This effect runs after the component mounts AND whenever 'count' changes
  useEffect(() => {
    console.log(`useEffect ran! Count is now: ${count}`);

    // Optional cleanup function
    return () => {
      console.log(`Cleaning up. Previous count was: ${count}`);
    };
  }, [count]); // Effect depends on 'count'

  return (
    <div>
      <h2>useEffect Demo</h2>
      <p>You clicked {count} times.</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}

export default UseEffectDemo;
