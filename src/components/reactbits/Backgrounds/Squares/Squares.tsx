'use client'
import * as React from 'react'

interface SquaresBackgroundProps {
    direction?: "up" | "down" | "left" | "right" | "diagonal";
    speed?: number;
    borderColor?: string;
    squareSize?: number;
    hoverFillColor?: string;
}

const Squares = ({
    direction = 'right',
    speed = 0.3,
    borderColor = '#f8f8f8',
    squareSize = 20,
    hoverFillColor = '#999',
  }) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const requestRef = React.useRef<number | null>(null);
    const numSquaresX = React.useRef<number>();
    const numSquaresY = React.useRef<number>();
    const gridOffset = React.useRef({ x: 0, y: 0 });
    const [hoveredSquare, setHoveredSquare] = React.useState<{ x: number, y: number } | null>(null);
  
    React.useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
  
      const resizeCanvas = () => {
        (canvas as HTMLCanvasElement).width = canvas?.offsetWidth as number;
        (canvas as HTMLCanvasElement).height = canvas?.offsetHeight as number;
        numSquaresX.current = Math.ceil((canvas?.width as number) / squareSize) + 1;
        numSquaresY.current = Math.ceil((canvas?.height as number) / squareSize) + 1;
      };
  
      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();
  
      const drawGrid = () => {
        (ctx as CanvasRenderingContext2D).clearRect(0, 0, canvas?.width as number, canvas?.height as number);
  
        const startX = Math.floor(gridOffset.current.x / squareSize) * squareSize;
        const startY = Math.floor(gridOffset.current.y / squareSize) * squareSize;
  
        for (let x = startX; x < (canvas?.width as number) + squareSize; x += squareSize) {
          for (let y = startY; y <(canvas?.height as number)+ squareSize; y += squareSize) {
            const squareX = x - (gridOffset.current.x % squareSize);
            const squareY = y - (gridOffset.current.y % squareSize);
  
            if (
              hoveredSquare &&
              Math.floor((x - startX) / squareSize) === hoveredSquare.x &&
              Math.floor((y - startY) / squareSize) === hoveredSquare.y
            ) {
                (ctx as CanvasRenderingContext2D).fillStyle = hoverFillColor;
                (ctx as CanvasRenderingContext2D).fillRect(squareX, squareY, squareSize, squareSize);
            }
  
            (ctx as CanvasRenderingContext2D).strokeStyle = borderColor;
            (ctx as CanvasRenderingContext2D).strokeRect(squareX, squareY, squareSize, squareSize);
          }
        }
  
        const gradient = (ctx as CanvasRenderingContext2D).createRadialGradient(
          (canvas?.width as number) / 2,
          (canvas?.height as number) / 2,
          0,
          (canvas?.width as number) / 2,
          (canvas?.height as number) / 2,
          Math.sqrt(Math.pow((canvas?.width as number), 2) + Math.pow((canvas?.height as number), 2)) / 2
        );
        gradient.addColorStop(0, 'rgba(228, 228, 231, 0)');
        gradient.addColorStop(1, '#fafffb');
  
        (ctx as CanvasRenderingContext2D).fillStyle = gradient;
        (ctx as CanvasRenderingContext2D).fillRect(0, 0, (canvas?.width as number), (canvas?.height as number));
      };
  
      const updateAnimation = () => {
        const effectiveSpeed = Math.max(speed, 0.1);
        switch (direction) {
          case 'right':
            gridOffset.current.x = (gridOffset.current.x - effectiveSpeed + squareSize) % squareSize;
            break;
          case 'left':
            gridOffset.current.x = (gridOffset.current.x + effectiveSpeed + squareSize) % squareSize;
            break;
          case 'up':
            gridOffset.current.y = (gridOffset.current.y + effectiveSpeed + squareSize) % squareSize;
            break;
          case 'down':
            gridOffset.current.y = (gridOffset.current.y - effectiveSpeed + squareSize) % squareSize;
            break;
          case 'diagonal':
            gridOffset.current.x = (gridOffset.current.x - effectiveSpeed + squareSize) % squareSize;
            gridOffset.current.y = (gridOffset.current.y - effectiveSpeed + squareSize) % squareSize;
            break;
          default:
            break;
        }
  
        drawGrid();
        requestRef.current = requestAnimationFrame(updateAnimation);
      };
  
      // Track mouse hover
      const handleMouseMove = (event: HTMLElementEventMap['mousemove']) => {
        const rect = (canvas as HTMLCanvasElement).getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
  
        const startX = Math.floor(gridOffset.current.x / squareSize) * squareSize;
        const startY = Math.floor(gridOffset.current.y / squareSize) * squareSize;
  
        const hoveredSquareX = Math.floor((mouseX + gridOffset.current.x - startX) / squareSize);
        const hoveredSquareY = Math.floor((mouseY + gridOffset.current.y - startY) / squareSize);
  
        setHoveredSquare({ x: hoveredSquareX, y: hoveredSquareY });
      };
  
      const handleMouseLeave = () => {
        setHoveredSquare(null);
      };
  
      (canvas as HTMLCanvasElement).addEventListener('mousemove', handleMouseMove);
      (canvas as HTMLCanvasElement).addEventListener('mouseleave', handleMouseLeave);
  
      requestRef.current = requestAnimationFrame(updateAnimation);
  
      return () => {
        window.removeEventListener('resize', resizeCanvas);
        cancelAnimationFrame(requestRef.current as number);
        (canvas as HTMLCanvasElement).removeEventListener('mousemove', handleMouseMove);
        (canvas as HTMLCanvasElement).removeEventListener('mouseleave', handleMouseLeave);
      };
    }, [direction, speed, borderColor, hoverFillColor, hoveredSquare, squareSize]);
  
    return <canvas ref={canvasRef} className="absolute inset-0 z-[2] w-full h-full border-none block"></canvas>;
  };
  
  export default Squares;