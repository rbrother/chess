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
  promotePawn,
  getAIMove
} from '../utils/chessLogic'
import './ChessBoard.css'

const ChessBoard = () => {
  const [board, setBoard] = useState(initialBoard)
  const [currentPlayer, setCurrentPlayer] = useState(COLORS.WHITE)
  const [selectedSquare, setSelectedSquare] = useState(null)
  const [draggedPiece, setDraggedPiece] = useState(null)
  const [gameStatus, setGameStatus] = useState(null)
  const [moveHistory, setMoveHistory] = useState([])
  const [gameMode, setGameMode] = useState('human') // 'human' or 'ai'
  const [aiDifficulty, setAiDifficulty] = useState(12)
  const [isAiThinking, setIsAiThinking] = useState(false)
  const [humanColor, setHumanColor] = useState(COLORS.WHITE)

  const canPlayerMovePiece = (piece) => {
    if (!piece) return false
    if (gameMode === 'ai') {
      // In AI mode, only allow human to move their pieces
      return getPieceColor(piece) === humanColor && currentPlayer === humanColor
    }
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
    const newMoveHistory = [...moveHistory, move]
    setMoveHistory(newMoveHistory)

    // Check game status
    const status = getGameStatus(newBoard, nextPlayer)
    setGameStatus(status)

    // If AI mode and it's AI's turn, make AI move
    if (gameMode === 'ai' && nextPlayer !== humanColor && !status) {
      makeAIMove(newBoard, nextPlayer, newMoveHistory)
    }

    return true
  }

  const makeAIMove = async (currentBoard, aiPlayer, currentMoveHistory) => {
    setIsAiThinking(true)

    try {
      const aiMove = await getAIMove(currentBoard, aiPlayer, currentMoveHistory, aiDifficulty)

      if (aiMove) {
        const { fromRow, fromCol, toRow, toCol, promotion } = aiMove

        // Validate AI move
        if (isValidMoveWithSpecial(currentBoard, fromRow, fromCol, toRow, toCol, currentMoveHistory)) {
          let newBoard = makeSpecialMove(currentBoard, fromRow, fromCol, toRow, toCol, currentMoveHistory)

          if (newBoard) {
            // Handle pawn promotion
            const piece = currentBoard[fromRow][fromCol]
            if (needsPawnPromotion(piece, toRow)) {
              const promotionPiece = promotion || 'Q'
              newBoard = promotePawn(newBoard, toRow, toCol, promotionPiece)
            }

            // Update board and switch back to human
            setBoard(newBoard)
            setCurrentPlayer(humanColor)

            // Add AI move to history
            const aiMoveRecord = { fromRow, fromCol, toRow, toCol, piece: currentBoard[fromRow][fromCol] }
            setMoveHistory(prev => [...prev, aiMoveRecord])

            // Check game status
            const status = getGameStatus(newBoard, humanColor)
            setGameStatus(status)
          }
        }
      }
    } catch (error) {
      console.error('AI move failed:', error)
      setGameStatus('AI move failed. Continue playing.')
    } finally {
      setIsAiThinking(false)
    }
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
    setIsAiThinking(false)
  }

  const startAIGame = (playerColor) => {
    resetGame()
    setGameMode('ai')
    setHumanColor(playerColor)

    // If human chose black, AI (white) moves first
    if (playerColor === COLORS.BLACK) {
      setTimeout(() => {
        makeAIMove(initialBoard, COLORS.WHITE, [])
      }, 500)
    }
  }

  const startHumanGame = () => {
    resetGame()
    setGameMode('human')
  }

  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']

  return (
    <div className="chess-game">
      <div className="game-info">
        <h2>
          {gameMode === 'ai' ? (
            isAiThinking ? (
              <span className="ai-thinking">🤖 AI is thinking...</span>
            ) : (
              `${gameMode === 'ai' ? (currentPlayer === humanColor ? 'Your' : 'AI') : 'Current'} Turn: ${currentPlayer === COLORS.WHITE ? 'White' : 'Black'}`
            )
          ) : (
            `Current Player: ${currentPlayer === COLORS.WHITE ? 'White' : 'Black'}`
          )}
        </h2>

        {gameStatus && (
          <div className={`game-status ${gameStatus.includes('check') ? 'check' : ''}`}>
            {gameStatus}
          </div>
        )}

        <div className="game-mode-selector">
          <h3>Game Mode:</h3>
          <div className="mode-buttons">
            <button
              className={`mode-button ${gameMode === 'human' ? 'active' : ''}`}
              onClick={startHumanGame}
            >
              👥 Human vs Human
            </button>
            <button
              className={`mode-button ${gameMode === 'ai' && humanColor === COLORS.WHITE ? 'active' : ''}`}
              onClick={() => startAIGame(COLORS.WHITE)}
            >
              🤖 Play as White vs AI
            </button>
            <button
              className={`mode-button ${gameMode === 'ai' && humanColor === COLORS.BLACK ? 'active' : ''}`}
              onClick={() => startAIGame(COLORS.BLACK)}
            >
              🤖 Play as Black vs AI
            </button>
          </div>
        </div>

        <div className="game-controls">
          <button className="reset-button" onClick={resetGame}>
            New Game
          </button>
          <div className="move-count">
            Move: {Math.floor(moveHistory.length / 2) + 1}
          </div>
          {gameMode === 'ai' && (
            <div className="ai-controls">
              <label>
                AI Difficulty:
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(parseInt(e.target.value))}
                  disabled={isAiThinking}
                >
                  <option value={8}>Easy (Depth 8)</option>
                  <option value={12}>Medium (Depth 12)</option>
                  <option value={16}>Hard (Depth 16)</option>
                  <option value={18}>Expert (Depth 18)</option>
                </select>
              </label>
            </div>
          )}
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
