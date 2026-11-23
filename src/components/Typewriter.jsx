import React, { useState, useEffect } from 'react';

export default function Typewriter({
  texts,
  className = "",
  speed = 100,
  delay = 2000
}) {
  const [index, setIndex] = useState(0);
  const [displayed, setDisplayed] = useState(texts[0] ? texts[0].slice(0, 1) : "");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timer;
    const tick = () => {
      const fullText = texts[index];
      let nextText;
      if (isDeleting) {
        nextText = fullText.substring(0, displayed.length - 1);
      } else {
        nextText = fullText.substring(0, displayed.length + 1);
      }
      setDisplayed(nextText);

      let delta = speed;
      if (isDeleting) delta /= 2;

      if (!isDeleting && nextText === fullText) {
        delta = delay;
        setIsDeleting(true);
      } else if (isDeleting && nextText === "") {
        setIsDeleting(false);
        setIndex((prev) => (prev + 1) % texts.length);
      }

      timer = setTimeout(tick, delta);
    };

    timer = setTimeout(tick, speed);
    return () => clearTimeout(timer);
  }, [displayed, isDeleting, index, texts, speed, delay]);

  return (
    <span className={`inline-block ${className}`}>
      {displayed}
      <span aria-hidden="true" className="ml-1 inline-block animate-cursor-blink text-amber-500 font-bold">
        |
      </span>
    </span>
  );
}

