import React, { useState, useEffect } from 'react';
import { X, Minus, RotateCcw, Calculator as CalcIcon, Move, Check } from 'lucide-react';

interface ScientificCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertAnswer?: (value: string) => void;
}

export default function ScientificCalculator({ isOpen, onClose, onInsertAnswer }: ScientificCalculatorProps) {
  const [display, setDisplay] = useState<string>('0');
  const [formula, setFormula] = useState<string>('');
  const [isRad, setIsRad] = useState<boolean>(false);
  const [memory, setMemory] = useState<number>(0);
  const [isNewInput, setIsNewInput] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Dragging state
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Center window on initial open
  useEffect(() => {
    if (isOpen) {
      const initialX = Math.max(10, (window.innerWidth - 420) / 2);
      const initialY = Math.max(20, (window.innerHeight - 560) / 2);
      setPosition({ x: initialX, y: initialY });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag when grabbing header
    if ((e.target as HTMLElement).closest('.calc-drag-handle')) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = Math.min(Math.max(0, e.clientX - dragStart.x), window.innerWidth - 380);
    const newY = Math.min(Math.max(0, e.clientY - dragStart.y), window.innerHeight - 200);
    setPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Helper for evaluation
  const handleDigit = (digit: string) => {
    if (isNewInput || display === '0' || display === 'Error') {
      setDisplay(digit);
      setIsNewInput(false);
    } else {
      setDisplay(display + digit);
    }
  };

  const handleDecimal = () => {
    if (isNewInput) {
      setDisplay('0.');
      setIsNewInput(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setIsNewInput(true);
  };

  const handleAllClear = () => {
    setDisplay('0');
    setFormula('');
    setIsNewInput(true);
  };

  const handleBackspace = () => {
    if (display.length > 1 && display !== 'Error') {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
      setIsNewInput(true);
    }
  };

  const handleOperator = (op: string) => {
    setFormula(`${formula} ${display} ${op}`);
    setIsNewInput(true);
  };

  const calculate = () => {
    try {
      let expression = `${formula} ${display}`
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'Math.PI')
        .replace(/\^/g, '**');

      // Evaluate expression safely
      // eslint-disable-next-line no-eval
      const result = eval(expression);
      if (isNaN(result) || !isFinite(result)) {
        setDisplay('Error');
      } else {
        const formatted = Number.isInteger(result) ? result.toString() : parseFloat(result.toFixed(8)).toString();
        setDisplay(formatted);
        setFormula('');
      }
      setIsNewInput(true);
    } catch {
      setDisplay('Error');
      setIsNewInput(true);
    }
  };

  const handleMathFunc = (type: string) => {
    try {
      const num = parseFloat(display);
      if (isNaN(num)) return;
      let res = 0;

      // Convert angle if needed for trig
      const angle = isRad ? num : (num * Math.PI) / 180;

      switch (type) {
        case 'sin':
          res = Math.sin(angle);
          break;
        case 'cos':
          res = Math.cos(angle);
          break;
        case 'tan':
          res = Math.tan(angle);
          break;
        case 'asin':
          res = isRad ? Math.asin(num) : (Math.asin(num) * 180) / Math.PI;
          break;
        case 'acos':
          res = isRad ? Math.acos(num) : (Math.acos(num) * 180) / Math.PI;
          break;
        case 'atan':
          res = isRad ? Math.atan(num) : (Math.atan(num) * 180) / Math.PI;
          break;
        case 'ln':
          res = Math.log(num);
          break;
        case 'log':
          res = Math.log10(num);
          break;
        case 'sqrt':
          res = Math.sqrt(num);
          break;
        case 'cbrt':
          res = Math.cbrt(num);
          break;
        case 'sqr':
          res = Math.pow(num, 2);
          break;
        case 'cube':
          res = Math.pow(num, 3);
          break;
        case 'reciprocal':
          res = 1 / num;
          break;
        case 'negate':
          res = -num;
          break;
        case 'exp':
          res = Math.exp(num);
          break;
        case '10x':
          res = Math.pow(10, num);
          break;
        case 'abs':
          res = Math.abs(num);
          break;
        case 'fact':
          if (num < 0 || !Number.isInteger(num)) res = NaN;
          else {
            let f = 1;
            for (let i = 2; i <= num; i++) f *= i;
            res = f;
          }
          break;
        default:
          return;
      }

      if (isNaN(res) || !isFinite(res)) {
        setDisplay('Error');
      } else {
        const formatted = Number.isInteger(res) ? res.toString() : parseFloat(res.toFixed(8)).toString();
        setDisplay(formatted);
      }
      setIsNewInput(true);
    } catch {
      setDisplay('Error');
      setIsNewInput(true);
    }
  };

  const handleConstant = (c: 'pi' | 'e') => {
    if (c === 'pi') setDisplay(Math.PI.toFixed(8).toString());
    if (c === 'e') setDisplay(Math.E.toFixed(8).toString());
    setIsNewInput(true);
  };

  // Memory operations
  const handleMemory = (action: 'MC' | 'MR' | 'MS' | 'M+' | 'M-') => {
    const val = parseFloat(display) || 0;
    switch (action) {
      case 'MC':
        setMemory(0);
        break;
      case 'MR':
        setDisplay(memory.toString());
        setIsNewInput(true);
        break;
      case 'MS':
        setMemory(val);
        setIsNewInput(true);
        break;
      case 'M+':
        setMemory(prev => prev + val);
        setIsNewInput(true);
        break;
      case 'M-':
        setMemory(prev => prev - val);
        setIsNewInput(true);
        break;
    }
  };

  const handleCopy = () => {
    if (onInsertAnswer) {
      onInsertAnswer(display);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } else {
      navigator.clipboard.writeText(display);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="fixed z-50 w-[380px] md:w-[420px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden font-sans select-none"
    >
      {/* Header / Drag Handle */}
      <div className="calc-drag-handle bg-slate-800 px-4 py-3 flex items-center justify-between cursor-move text-white border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Move className="w-4 h-4 text-slate-400" />
          <CalcIcon className="w-4 h-4 text-blue-400" />
          <span className="text-xs md:text-sm font-bold tracking-wide text-slate-200">
            Scientific Calculator (Virtual)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRad(!isRad)}
            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
              isRad
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-700 text-slate-300 border-slate-600'
            }`}
          >
            {isRad ? 'RAD' : 'DEG'}
          </button>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-700 p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Screen Display */}
      <div className="bg-slate-950 p-4 border-b border-slate-800">
        <div className="flex justify-between items-center text-xs text-slate-400 h-5 font-mono overflow-x-auto">
          <span>{memory !== 0 ? '[M]' : ''}</span>
          <span>{formula}</span>
        </div>
        <div className="text-right text-2xl md:text-3xl font-mono font-bold text-emerald-400 tracking-wider truncate py-1">
          {display}
        </div>
        {onInsertAnswer && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-lg font-semibold transition-all shadow"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : null}
              {copied ? 'Inserted!' : 'Insert Answer into Test'}
            </button>
          </div>
        )}
      </div>

      {/* Calculator Buttons Layout */}
      <div className="p-3 bg-slate-900 grid grid-cols-5 gap-1.5 text-xs">
        {/* Memory Bar */}
        <button onClick={() => handleMemory('MC')} className="btn-calc-mem">MC</button>
        <button onClick={() => handleMemory('MR')} className="btn-calc-mem">MR</button>
        <button onClick={() => handleMemory('MS')} className="btn-calc-mem">MS</button>
        <button onClick={() => handleMemory('M+')} className="btn-calc-mem">M+</button>
        <button onClick={() => handleMemory('M-')} className="btn-calc-mem">M-</button>

        {/* Row 1 Scientific */}
        <button onClick={() => handleMathFunc('sin')} className="btn-calc-sci">sin</button>
        <button onClick={() => handleMathFunc('cos')} className="btn-calc-sci">cos</button>
        <button onClick={() => handleMathFunc('tan')} className="btn-calc-sci">tan</button>
        <button onClick={() => handleMathFunc('sqr')} className="btn-calc-sci">x²</button>
        <button onClick={() => handleMathFunc('sqrt')} className="btn-calc-sci">√x</button>

        {/* Row 2 Scientific */}
        <button onClick={() => handleMathFunc('asin')} className="btn-calc-sci">sin⁻¹</button>
        <button onClick={() => handleMathFunc('acos')} className="btn-calc-sci">cos⁻¹</button>
        <button onClick={() => handleMathFunc('atan')} className="btn-calc-sci">tan⁻¹</button>
        <button onClick={() => handleMathFunc('cube')} className="btn-calc-sci">x³</button>
        <button onClick={() => handleMathFunc('cbrt')} className="btn-calc-sci">∛x</button>

        {/* Row 3 Scientific */}
        <button onClick={() => handleMathFunc('ln')} className="btn-calc-sci">ln</button>
        <button onClick={() => handleMathFunc('log')} className="btn-calc-sci">log₁₀</button>
        <button onClick={() => handleMathFunc('reciprocal')} className="btn-calc-sci">1/x</button>
        <button onClick={() => handleOperator('^')} className="btn-calc-sci">xʸ</button>
        <button onClick={() => handleMathFunc('fact')} className="btn-calc-sci">n!</button>

        {/* Row 4 Scientific & Clear */}
        <button onClick={() => handleConstant('pi')} className="btn-calc-sci">π</button>
        <button onClick={() => handleConstant('e')} className="btn-calc-sci">e</button>
        <button onClick={() => handleMathFunc('negate')} className="btn-calc-sci">±</button>
        <button onClick={handleClear} className="btn-calc-action bg-amber-600 hover:bg-amber-500">C</button>
        <button onClick={handleAllClear} className="btn-calc-action bg-red-600 hover:bg-red-500">AC</button>

        {/* Numpad & Standard Operations */}
        <button onClick={() => handleDigit('7')} className="btn-calc-num">7</button>
        <button onClick={() => handleDigit('8')} className="btn-calc-num">8</button>
        <button onClick={() => handleDigit('9')} className="btn-calc-num">9</button>
        <button onClick={handleBackspace} className="btn-calc-action bg-slate-700 hover:bg-slate-600">⌫</button>
        <button onClick={() => handleOperator('/')} className="btn-calc-op">÷</button>

        <button onClick={() => handleDigit('4')} className="btn-calc-num">4</button>
        <button onClick={() => handleDigit('5')} className="btn-calc-num">5</button>
        <button onClick={() => handleDigit('6')} className="btn-calc-num">6</button>
        <button onClick={() => handleOperator('*')} className="btn-calc-op">×</button>
        <button onClick={() => handleOperator('-')} className="btn-calc-op">-</button>

        <button onClick={() => handleDigit('1')} className="btn-calc-num">1</button>
        <button onClick={() => handleDigit('2')} className="btn-calc-num">2</button>
        <button onClick={() => handleDigit('3')} className="btn-calc-num">3</button>
        <button onClick={() => handleOperator('+')} className="btn-calc-op" rowSpan={2}>+</button>
        <button onClick={calculate} className="btn-calc-eq row-span-2 bg-blue-600 hover:bg-blue-500">=</button>

        <button onClick={() => handleDigit('0')} className="btn-calc-num col-span-2">0</button>
        <button onClick={handleDecimal} className="btn-calc-num">.</button>
      </div>
    </div>
  );
}
