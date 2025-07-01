// import { useState, useEffect } from "react";

// interface TypingAnimationProps {
//   texts: string[];
//   className?: string;
// }

// const TypingAnimation = ({ texts, className = "" }: TypingAnimationProps) => {
//   const [currentTextIndex, setCurrentTextIndex] = useState(0);
//   const [currentText, setCurrentText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [typingSpeed, setTypingSpeed] = useState(100);

//   useEffect(() => {
//     const handleTyping = () => {
//       const fullText = texts[currentTextIndex];

//       if (isDeleting) {
//         setCurrentText(fullText.substring(0, currentText.length - 1));
//         setTypingSpeed(50);
//       } else {
//         setCurrentText(fullText.substring(0, currentText.length + 1));
//         setTypingSpeed(120);
//       }

//       if (!isDeleting && currentText === fullText) {
//         setTimeout(() => setIsDeleting(true), 2500);
//       } else if (isDeleting && currentText === "") {
//         setIsDeleting(false);
//         setCurrentTextIndex((prev) => (prev + 1) % texts.length);
//       }
//     };

//     const timer = setTimeout(handleTyping, typingSpeed);
//     return () => clearTimeout(timer);
//   }, [currentText, isDeleting, currentTextIndex, texts, typingSpeed]);

//   return (
//     <span className={className}>
//       {currentText}
//       <span className="animate-pulse text-slate-500 ml-1 font-light">|</span>
//     </span>
//   );
// };

// export default TypingAnimation;

import { useState, useEffect } from "react";

interface TypingAnimationProps {
  texts: string[];
  className?: string;
}

const TypingAnimation = ({ texts, className = "" }: TypingAnimationProps) => {
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    const handleTyping = () => {
      const fullText = texts[currentTextIndex];

      if (isDeleting) {
        setCurrentText(fullText.substring(0, currentText.length - 1));
        setTypingSpeed(50);
      } else {
        setCurrentText(fullText.substring(0, currentText.length + 1));
        setTypingSpeed(120);
      }

      if (!isDeleting && currentText === fullText) {
        setTimeout(() => setIsDeleting(true), 2500);
      } else if (isDeleting && currentText === "") {
        setIsDeleting(false);
        setCurrentTextIndex((prev) => (prev + 1) % texts.length);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentTextIndex, texts, typingSpeed]);

  return (
    <span className={className}>
      {currentText}
      <span className="animate-pulse text-slate-500 ml-1 font-light">|</span>
    </span>
  );
};

export default TypingAnimation;
