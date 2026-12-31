import { useState, useEffect, useRef } from 'react';
import { getMergeSortAnimations } from '../sortingAlgorithms';

const MAX_ARRAY_LENGTH = 1000;
const ANIMATION_SPEED = 1;

const generateRandomColor = () => `#${Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0')}`;

const generateArray = (length) => Array.from(
  { length }, () => Math.floor(Math.random() * 726) + 5
);

export default function SortingVisualizer() {
  const [values, setValues] = useState(() => generateArray(window.innerWidth <= 600 ? 100 : 350));
  const [lengthInput, setLengthInput] = useState(() => String(values.length));
  const [startingColor, setStartingColor] = useState(generateRandomColor);
  const [highlightedBars, setHighlightedBars] = useState([]);
  const [isSorting, setIsSorting] = useState(false);
  const [lengthError, setLengthError] = useState('');
  const frame = useRef(null);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  const stopSorting = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setHighlightedBars([]);
    setIsSorting(false);
  };

  const resetArray = () => {
    stopSorting();
    setValues(generateArray(values.length));
  };

  const mergeSort = () => {
    if (isSorting) return;
    const animations = getMergeSortAnimations(values);
    if (!animations.length) return;
    const updatedValues = values.slice();
    let nextAnimation = 0;
    let startTime;
    setIsSorting(true);

    const animate = (time) => {
      if (startTime === undefined) startTime = time;
      const lastAnimation = Math.min(
        animations.length - 1,
        Math.floor((time - startTime) / ANIMATION_SPEED)
      );
      let highlighted = [];
      while (nextAnimation <= lastAnimation) {
        const [index, value] = animations[nextAnimation];
        if (nextAnimation % 3 === 0) highlighted = [index, value];
        else if (nextAnimation % 3 === 1) highlighted = [];
        else updatedValues[index] = value;
        nextAnimation += 1;
      }
      setValues(updatedValues.slice());
      setHighlightedBars(highlighted);
      if (nextAnimation < animations.length) {
        frame.current = requestAnimationFrame(animate);
      } else {
        frame.current = null;
        setHighlightedBars([]);
        setIsSorting(false);
      }
    };

    frame.current = requestAnimationFrame(animate);
  };

  const randomColor = () => {
    stopSorting();
    setStartingColor(generateRandomColor());
    setValues(generateArray(values.length));
  };

  const handleArrayLengthSubmit = () => {
    const length = Number(lengthInput);
    if (!Number.isInteger(length) || length < 1 || length > MAX_ARRAY_LENGTH) {
      setLengthError(`Enter a whole number between 1 and ${MAX_ARRAY_LENGTH}.`);
      return;
    }
    stopSorting();
    setLengthError('');
    setValues(generateArray(length));
  };

  const textShadowStyle = {
    textShadow: `
			2px 1px ${startingColor},
			4px 2px ${startingColor},
			6px 4px ${startingColor},
			8px 5px ${startingColor},
			10px 6px ${startingColor},
			12px 7px ${startingColor},
			14px 8px ${startingColor},
			16px 9px black,
			18px 10px black,
			20px 11px black,
			22px 12px black,
			24px 13px black,
			28px 14px rgba(0, 0, 0, 0.9),
			30px 15px rgba(0, 0, 0, 0.7),
			32px 16px rgba(0, 0, 0, 0.5),
			34px 17px rgba(0, 0, 0, 0.3),
			36px 18px rgba(0, 0, 0, 0.1),
			40px 20px rgba(0, 0, 0, 0.1)
		`,
  };

  return (
    <div className="flex-wrapper" style={{ '--primary-color': startingColor }}>
      <div className="array-container" aria-label="Array visualization" style={{ '--bar-count': values.length }}>
        {values.map((value, idx) => (
          <div
            className="array-bar"
            key={idx}
            style={{
              height: `${(value / 730) * 100}%`,
              backgroundColor: highlightedBars.includes(idx) ? '#fff' : startingColor,
            }}
          />
        ))}
      </div>

      <div className="button-row">
        <button type="button" onClick={resetArray}>Generate New Array</button>
        <button type="button" onClick={mergeSort} disabled={isSorting}>Merge Sort</button>
        <button type="button" onClick={randomColor}>Random Color</button>

        <label htmlFor="array-length">Enter a number to change length of array</label>
        <input
          id="array-length"
          type="number"
          min="1"
          max={MAX_ARRAY_LENGTH}
          value={lengthInput}
          aria-invalid={Boolean(lengthError)}
          aria-describedby={lengthError ? 'array-length-error' : undefined}
          onChange={(event) => setLengthInput(event.target.value)}
        />
        <button type="button" onClick={handleArrayLengthSubmit}>
          Enter
        </button>
        {lengthError && <p id="array-length-error" role="alert">{lengthError}</p>}
      </div>

      <h1 className="length">Current Array Length: {values.length}</h1>

      <div className="mergeSort__container">
        <p className="mergeSort mergeSort__top">MERGE SORT</p>
        <p
          className="mergeSort mergeSort__bot"
          style={textShadowStyle}
        >
          MERGE SORT
        </p>
      </div>
    </div>
  );
}
