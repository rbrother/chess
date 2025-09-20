import { useState } from 'react'
import ChessPieces from './ChessPieces'
import {
  initialBoard,
  getPieceColor,
  COLORS,
  getGameStatus,
  isInCheck,
  isValidMoveWithSpecial,
  makeSpecialMove,
  needsPawnPromotion,
  promotePawn
} from '../utils/chessLogic'
import './ChessBoard.css'

const ChessBoard = () => {
  const [board, setBoard] = useState(initialBoard)
  const [currentPlayer, setCurrentPlayer] = useState(COLORS.WHITE)
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [draggedPiece, setDraggedPiece] = useState(null)
  const [gameStatus, setGameStatus] = useState(null)
  const [moveHistory, setMoveHistory] = useState([])

  const canPlayerMovePiece = (piece) => {
    if (!piece) return false
    return getPieceColor(piece) === currentPlayer
  }

  const handleSquareClick = (row, col) => {
    const piece = board[row][col]
    
    if (selectedSquare) {
      // Try to move piece
      if (selectedSquare.row === row && selectedSquare.col === col) {
        // Deselect if clicking same square
        setSelectedSquare(null)
      } else {
        // Attempt move
        makeMove(selectedSquare.row, selectedSquare.col, row, col)
        setSelectedSquare(null)
      }
    } else if (piece && canPlayerMovePiece(piece)) {
      // Select piece
      setSelectedSquare({ row, col })
    }
  }

  const makeMove = (fromRow, fromCol, toRow, toCol, promotionPiece = 'Q') => {
    // Validate the move using enhanced chess logic with special moves
    if (!isValidMoveWithSpecial(board, fromRow, fromCol, toRow, toCol, moveHistory)) {
      return false
    }

    let newBoard = makeSpecialMove(board, fromRow, fromCol, toRow, toCol, moveHistory)
    if (!newBoard) {
      return false
    }

    // Handle pawn promotion
    const piece = board[fromRow][fromCol]
    if (needsPawnPromotion(piece, toRow)) {
      newBoard = promotePawn(newBoard, toRow, toCol, promotionPiece)
    }

    // Check if this move would leave the king in check
    if (isInCheck(newBoard, currentPlayer)) {
      return false
    }

    // Update board and switch players
    setBoard(newBoard)
    const nextPlayer = currentPlayer === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE
    setCurrentPlayer(nextPlayer)

    // Add move to history
    const move = { fromRow, fromCol, toRow, toCol, piece: board[fromRow][fromCol] }
    setMoveHistory(prev => [...prev, move])

    // Check game status
    const status = getGameStatus(newBoard, nextPlayer)
    setGameStatus(status)

    return true
  }

  const handleDragStart = (e, row, col) => {
    const piece = board[row][col]
    if (canPlayerMovePiece(piece)) {
      setDraggedPiece({ piece, fromRow: row, fromCol: col })
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', '') // Required for some browsers

      // Add visual feedback
      e.target.style.opacity = '0.5'
    } else {
      e.preventDefault()
    }
  }

  const handleDragEnd = (e) => {
    // Reset visual feedback
    e.target.style.opacity = '1'
    setDraggedPiece(null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragEnter = (e) => {
    e.preventDefault()
  }

  const handleDrop = (e, row, col) => {
    e.preventDefault()
    if (draggedPiece) {
      const success = makeMove(draggedPiece.fromRow, draggedPiece.fromCol, row, col)
      if (!success) {
        // Visual feedback for invalid move
        e.target.style.backgroundColor = '#ff6b6b'
        setTimeout(() => {
          e.target.style.backgroundColor = ''
        }, 300)
      }
      setDraggedPiece(null)
    }
  }

  const renderSquare = (row, col) => {
    const piece = board[row][col]
    const isLight = (row + col) % 2 === 0
    const isSelected = selectedSquare && selectedSquare.row === row && selectedSquare.col === col
    const isDragTarget = draggedPiece &&
      isValidMoveWithSpecial(board, draggedPiece.fromRow, draggedPiece.fromCol, row, col, moveHistory) &&
      (() => {
        const testBoard = makeSpecialMove(board, draggedPiece.fromRow, draggedPiece.fromCol, row, col, moveHistory)
        return testBoard && !isInCheck(testBoard, currentPlayer)
      })()

    return (
      <div
        key={`${row}-${col}`}
        className={`square ${isLight ? 'light' : 'dark'} ${isSelected ? 'selected' : ''} ${isDragTarget ? 'valid-target' : ''}`}
        onClick={() => handleSquareClick(row, col)}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDrop={(e) => handleDrop(e, row, col)}
      >
        {piece && (
          <div
            className="piece"
            draggable={canPlayerMovePiece(piece)}
            onDragStart={(e) => handleDragStart(e, row, col)}
            onDragEnd={handleDragEnd}
          >
            {ChessPieces[piece] ? ChessPieces[piece]() : piece}
          </div>
        )}
      </div>
    )
  }

  const resetGame = () => {
    setBoard(initialBoard)
    setCurrentPlayer(COLORS.WHITE)
    setSelectedSquare(null)
    setDraggedPiece(null)
    setGameStatus(null)
    setMoveHistory([])
  }

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']

  return (
    <div className="chess-game">
      <div className="game-info">
        <h2>Current Player: {currentPlayer === COLORS.WHITE ? 'White' : 'Black'}</h2>
        {gameStatus && (
          <div className={`game-status ${gameStatus.includes('check') ? 'check' : ''}`}>
            {gameStatus}
          </div>
        )}
        <div className="game-controls">
          <button className="reset-button" onClick={resetGame}>
            New Game
          </button>
          <div className="move-count">
            Move: {Math.floor(moveHistory.length / 2) + 1}
          </div>
        </div>
      </div>

      <div className="board-container">
        <div className="rank-labels">
          {ranks.map(rank => (
            <div key={rank} className="rank-label">{rank}</div>
          ))}
        </div>

        <div className="chess-board">
          {board.map((row, rowIndex) =>
            row.map((_, colIndex) => renderSquare(rowIndex, colIndex))
          )}
        </div>

        <div className="file-labels">
          {files.map(file => (
            <div key={file} className="file-label">{file}</div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ChessBoard
