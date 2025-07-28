'use client'

import { useState } from 'react'
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"

type Player = 'red' | 'yellow' | null
type Board = Player[][]

export default function Puissance4() {
  const ROWS = 6
  const COLS = 7
  
  const [board, setBoard] = useState<Board>(() => 
    Array(ROWS).fill(null).map(() => Array(COLS).fill(null))
  )
  const [currentPlayer, setCurrentPlayer] = useState<'red' | 'yellow'>('red')
  const [winner, setWinner] = useState<Player>(null)
  const [isDraw, setIsDraw] = useState(false)
  const [winningCells, setWinningCells] = useState<[number, number][]>([])

  const checkWin = (board: Board, row: number, col: number, player: Player): [number, number][] | null => {
    const directions = [
      [0, 1],   // horizontal
      [1, 0],   // vertical
      [1, 1],   // diagonal down-right
      [1, -1]   // diagonal down-left
    ]

    for (const [dx, dy] of directions) {
      const cells: [number, number][] = [[row, col]]
      
      // Check in positive direction
      for (let i = 1; i < 4; i++) {
        const newRow = row + i * dx
        const newCol = col + i * dy
        if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && board[newRow][newCol] === player) {
          cells.push([newRow, newCol])
        } else {
          break
        }
      }
      
      // Check in negative direction
      for (let i = 1; i < 4; i++) {
        const newRow = row - i * dx
        const newCol = col - i * dy
        if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && board[newRow][newCol] === player) {
          cells.unshift([newRow, newCol])
        } else {
          break
        }
      }
      
      if (cells.length >= 4) {
        return cells.slice(0, 4)
      }
    }
    
    return null
  }

  const checkDraw = (board: Board): boolean => {
    return board.every(row => row.every(cell => cell !== null))
  }

  const dropDisc = (col: number) => {
    if (winner || isDraw) return
    
    // Find the first empty row from bottom
    let row = -1
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === null) {
        row = r
        break
      }
    }
    
    if (row === -1) return // Column is full
    
    const newBoard = board.map(r => [...r])
    newBoard[row][col] = currentPlayer
    
    const winCells = checkWin(newBoard, row, col, currentPlayer)
    
    if (winCells) {
      setWinner(currentPlayer)
      setWinningCells(winCells)
    } else if (checkDraw(newBoard)) {
      setIsDraw(true)
    } else {
      setCurrentPlayer(currentPlayer === 'red' ? 'yellow' : 'red')
    }
    
    setBoard(newBoard)
  }

  const resetGame = () => {
    setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)))
    setCurrentPlayer('red')
    setWinner(null)
    setIsDraw(false)
    setWinningCells([])
  }

  const isWinningCell = (row: number, col: number): boolean => {
    return winningCells.some(([r, c]) => r === row && c === col)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Card className="backdrop-blur-sm bg-white/10 border-white/20 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-transparent mb-4">
              🔴 Puissance 4 🟡
            </CardTitle>
            <div className="space-y-3">
              {winner ? (
                <div className="text-2xl font-bold animate-bounce">
                  <span className={`${winner === 'red' ? 'text-red-400' : 'text-yellow-400'} text-3xl`}>
                    🎉 {winner === 'red' ? '🔴 Rouge' : '🟡 Jaune'} a gagné ! 🎉
                  </span>
                </div>
              ) : isDraw ? (
                <div className="text-2xl font-bold text-gray-300 animate-pulse">
                  🤝 Match nul ! 🤝
                </div>
              ) : (
                <div className="text-xl text-white">
                  <span className="text-gray-300">Tour du joueur:</span>
                  <div className={`inline-flex items-center ml-2 px-4 py-2 rounded-full font-bold text-lg transition-all duration-300 ${
                    currentPlayer === 'red' 
                      ? 'bg-red-500/20 text-red-300 shadow-lg shadow-red-500/25 animate-pulse' 
                      : 'bg-yellow-500/20 text-yellow-300 shadow-lg shadow-yellow-500/25 animate-pulse'
                  }`}>
                    {currentPlayer === 'red' ? '🔴 Rouge' : '🟡 Jaune'}
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-6">
              {/* Column buttons */}
              <div className="flex gap-2">
                {Array.from({ length: COLS }, (_, col) => (
                  <Button
                    key={col}
                    onClick={() => dropDisc(col)}
                    disabled={!!winner || isDraw}
                    className="w-14 h-14 text-2xl font-bold bg-gradient-to-b from-gray-200 to-gray-400 hover:from-gray-100 hover:to-gray-300 text-gray-700 shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    variant="outline"
                  >
                    ⬇️
                  </Button>
                ))}
              </div>
              
              {/* Game board */}
              <div className="relative">
                <div className="bg-gradient-to-b from-blue-600 to-blue-800 p-4 rounded-2xl shadow-2xl border-4 border-blue-500/30">
                  <div className="grid grid-cols-7 gap-2">
                    {board.map((row, rowIndex) =>
                      row.map((cell, colIndex) => (
                        <div
                          key={`${rowIndex}-${colIndex}`}
                          className={`w-14 h-14 rounded-full border-2 border-blue-300/30 flex items-center justify-center transition-all duration-300 transform hover:scale-105 ${
                            cell === null
                              ? 'bg-white/90 shadow-inner'
                              : cell === 'red'
                              ? 'bg-gradient-to-b from-red-400 to-red-600 shadow-lg'
                              : 'bg-gradient-to-b from-yellow-300 to-yellow-500 shadow-lg'
                          } ${
                            isWinningCell(rowIndex, colIndex)
                              ? 'ring-4 ring-green-400 ring-offset-2 ring-offset-blue-600 animate-pulse scale-110'
                              : ''
                          }`}
                        >
                          {cell === 'red' && (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-red-300 to-red-500 shadow-inner"></div>
                          )}
                          {cell === 'yellow' && (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-b from-yellow-200 to-yellow-400 shadow-inner"></div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute -top-2 -left-2 w-6 h-6 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-blue-400 rounded-full animate-ping opacity-75"></div>
                <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-400 rounded-full animate-ping opacity-75"></div>
              </div>
              
              <Button
                onClick={resetGame}
                className="mt-6 px-8 py-3 text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1 rounded-full"
              >
                🎮 Nouvelle partie
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-8 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-3">📋 Règles du jeu</h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Alignez 4 pions de votre couleur horizontalement, verticalement ou en diagonale pour gagner ! 
              <br />
              Cliquez sur les flèches pour faire tomber vos pions dans les colonnes.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}