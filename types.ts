
export interface Obstacle {
  id: number;
  x: number; // 0 to 100 percentage
  y: number; // percentage from top
  speed: number;
  width: number;
}

export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}
