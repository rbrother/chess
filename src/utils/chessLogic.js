// Chess game logic and validation

export const PIECE_TYPES = {
  PAWN: 'p',
  ROOK: 'r',
  KNIGHT: 'n',
  BISHOP: 'b',
  QUEEN: 'q',
  KING: 'k'
}

export const COLORS = {
  WHITE: 'white',
  BLACK: 'black'
}

// Initial chess board setup
export const initialBoard = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
]

export const isWhitePiece = (piece) => {
  return piece && piece === piece.toUpperCase()
}

export const isBlackPiece = (piece) => {
  return piece && piece === piece.toLowerCase()
}

export const getPieceColor = (piece) => {
  if (!piece) return null
  return isWhitePiece(piece) ? COLORS.WHITE : COLORS.BLACK
}

export const getPieceType = (piece) => {
  if (!piece) return null
  return piece.toLowerCase()
}

export const isValidPosition = (row, col) => {
  return row >= 0 && row < 8 && col >= 0 && col < 8
}

export const isPathClear = (board, fromRow, fromCol, toRow, toCol) => {
  const rowDiff = toRow - fromRow
  const colDiff = toCol - fromCol
  
  const rowStep = rowDiff === 0 ? 0 : rowDiff / Math.abs(rowDiff)
  const colStep = colDiff === 0 ? 0 : colDiff / Math.abs(colDiff)
  
  let currentRow = fromRow + rowStep
  let currentCol = fromCol + colStep
  
  while (currentRow !== toRow || currentCol !== toCol) {
    if (board[currentRow][currentCol] !== null) {
      return false
    }
    currentRow += rowStep
    currentCol += colStep
  }
  
  return true
}

export const isValidPawnMove = (board, fromRow, fromCol, toRow, toCol, piece) => {
  const isWhite = isWhitePiece(piece)
  const direction = isWhite ? -1 : 1
  const startRow = isWhite ? 6 : 1
  
  const rowDiff = toRow - fromRow
  const colDiff = Math.abs(toCol - fromCol)
  
  // Forward move
  if (colDiff === 0) {
    // One square forward
    if (rowDiff === direction && board[toRow][toCol] === null) {
      return true
    }
    // Two squares forward from starting position
    if (fromRow === startRow && rowDiff === 2 * direction && 
        board[toRow][toCol] === null && board[fromRow + direction][fromCol] === null) {
      return true
    }
  }
  
  // Diagonal capture
  if (colDiff === 1 && rowDiff === direction) {
    const targetPiece = board[toRow][toCol]
    if (targetPiece && getPieceColor(targetPiece) !== getPieceColor(piece)) {
      return true
    }
  }
  
  return false
}

export const isValidRookMove = (board, fromRow, fromCol, toRow, toCol) => {
  // Rook moves horizontally or vertically
  if (fromRow !== toRow && fromCol !== toCol) {
    return false
  }
  
  return isPathClear(board, fromRow, fromCol, toRow, toCol)
}

export const isValidBishopMove = (board, fromRow, fromCol, toRow, toCol) => {
  const rowDiff = Math.abs(toRow - fromRow)
  const colDiff = Math.abs(toCol - fromCol)
  
  // Bishop moves diagonally
  if (rowDiff !== colDiff) {
    return false
  }
  
  return isPathClear(board, fromRow, fromCol, toRow, toCol)
}

export const isValidQueenMove = (board, fromRow, fromCol, toRow, toCol) => {
  // Queen combines rook and bishop moves
  return isValidRookMove(board, fromRow, fromCol, toRow, toCol) ||
         isValidBishopMove(board, fromRow, fromCol, toRow, toCol)
}

export const isValidKnightMove = (fromRow, fromCol, toRow, toCol) => {
  const rowDiff = Math.abs(toRow - fromRow)
  const colDiff = Math.abs(toCol - fromCol)
  
  // Knight moves in L-shape: 2+1 or 1+2
  return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2)
}

export const isValidKingMove = (fromRow, fromCol, toRow, toCol) => {
  const rowDiff = Math.abs(toRow - fromRow)
  const colDiff = Math.abs(toCol - fromCol)
  
  // King moves one square in any direction
  return rowDiff <= 1 && colDiff <= 1 && (rowDiff !== 0 || colDiff !== 0)
}

export const isValidMove = (board, fromRow, fromCol, toRow, toCol) => {
  // Check if positions are valid
  if (!isValidPosition(fromRow, fromCol) || !isValidPosition(toRow, toCol)) {
    return false
  }
  
  // Check if there's a piece to move
  const piece = board[fromRow][fromCol]
  if (!piece) {
    return false
  }
  
  // Check if destination is the same as source
  if (fromRow === toRow && fromCol === toCol) {
    return false
  }
  
  // Check if destination has a piece of the same color
  const targetPiece = board[toRow][toCol]
  if (targetPiece && getPieceColor(piece) === getPieceColor(targetPiece)) {
    return false
  }
  
  // Check piece-specific move rules
  const pieceType = getPieceType(piece)
  
  switch (pieceType) {
    case PIECE_TYPES.PAWN:
      return isValidPawnMove(board, fromRow, fromCol, toRow, toCol, piece)
    case PIECE_TYPES.ROOK:
      return isValidRookMove(board, fromRow, fromCol, toRow, toCol)
    case PIECE_TYPES.BISHOP:
      return isValidBishopMove(board, fromRow, fromCol, toRow, toCol)
    case PIECE_TYPES.QUEEN:
      return isValidQueenMove(board, fromRow, fromCol, toRow, toCol)
    case PIECE_TYPES.KNIGHT:
      return isValidKnightMove(fromRow, fromCol, toRow, toCol)
    case PIECE_TYPES.KING:
      return isValidKingMove(fromRow, fromCol, toRow, toCol)
    default:
      return false
  }
}

export const makeMove = (board, fromRow, fromCol, toRow, toCol) => {
  if (!isValidMove(board, fromRow, fromCol, toRow, toCol)) {
    return null
  }
  
  const newBoard = board.map(row => [...row])
  const piece = newBoard[fromRow][fromCol]
  
  newBoard[toRow][toCol] = piece
  newBoard[fromRow][fromCol] = null
  
  return newBoard
}

export const findKing = (board, color) => {
  const kingPiece = color === COLORS.WHITE ? 'K' : 'k'

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (board[row][col] === kingPiece) {
        return { row, col }
      }
    }
  }
  return null
}

export const isSquareUnderAttack = (board, row, col, byColor) => {
  // Check if a square is under attack by pieces of the given color
  for (let fromRow = 0; fromRow < 8; fromRow++) {
    for (let fromCol = 0; fromCol < 8; fromCol++) {
      const piece = board[fromRow][fromCol]
      if (piece && getPieceColor(piece) === byColor) {
        // Temporarily place an enemy piece on the target square to test capture
        const originalPiece = board[row][col]
        board[row][col] = byColor === COLORS.WHITE ? 'p' : 'P' // Dummy enemy piece

        const canAttack = isValidMove(board, fromRow, fromCol, row, col)

        // Restore original piece
        board[row][col] = originalPiece

        if (canAttack) {
          return true
        }
      }
    }
  }
  return false
}

export const isInCheck = (board, color) => {
  const king = findKing(board, color)
  if (!king) return false

  const enemyColor = color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE
  return isSquareUnderAttack(board, king.row, king.col, enemyColor)
}

export const getAllValidMoves = (board, color) => {
  const moves = []

  for (let fromRow = 0; fromRow < 8; fromRow++) {
    for (let fromCol = 0; fromCol < 8; fromCol++) {
      const piece = board[fromRow][fromCol]
      if (piece && getPieceColor(piece) === color) {
        for (let toRow = 0; toRow < 8; toRow++) {
          for (let toCol = 0; toCol < 8; toCol++) {
            if (isValidMove(board, fromRow, fromCol, toRow, toCol)) {
              // Check if this move would leave the king in check
              const newBoard = makeMove(board, fromRow, fromCol, toRow, toCol)
              if (newBoard && !isInCheck(newBoard, color)) {
                moves.push({ fromRow, fromCol, toRow, toCol })
              }
            }
          }
        }
      }
    }
  }

  return moves
}

export const isCheckmate = (board, color) => {
  if (!isInCheck(board, color)) return false
  return getAllValidMoves(board, color).length === 0
}

export const isStalemate = (board, color) => {
  if (isInCheck(board, color)) return false
  return getAllValidMoves(board, color).length === 0
}

export const getGameStatus = (board, currentPlayer) => {
  if (isCheckmate(board, currentPlayer)) {
    return `${currentPlayer === COLORS.WHITE ? 'Black' : 'White'} wins by checkmate!`
  }

  if (isStalemate(board, currentPlayer)) {
    return 'Game ends in stalemate!'
  }

  if (isInCheck(board, currentPlayer)) {
    return `${currentPlayer} is in check!`
  }

  return null
}

// Convert board to FEN notation for chess engines
export const boardToFEN = (board, currentPlayer, moveHistory = []) => {
  // Convert board to FEN piece placement
  let fen = ''
  for (let row = 0; row < 8; row++) {
    let emptyCount = 0
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col]
      if (piece === null) {
        emptyCount++
      } else {
        if (emptyCount > 0) {
          fen += emptyCount
          emptyCount = 0
        }
        fen += piece
      }
    }
    if (emptyCount > 0) {
      fen += emptyCount
    }
    if (row < 7) fen += '/'
  }

  // Add active color
  fen += ` ${currentPlayer === COLORS.WHITE ? 'w' : 'b'}`

  // Add castling availability (simplified - assumes castling available if king and rooks haven't moved)
  let castling = ''
  const whiteKingMoved = moveHistory.some(move => move.piece === 'K' && move.fromRow === 7 && move.fromCol === 4)
  const blackKingMoved = moveHistory.some(move => move.piece === 'k' && move.fromRow === 0 && move.fromCol === 4)
  const whiteKingsideRookMoved = moveHistory.some(move => move.piece === 'R' && move.fromRow === 7 && move.fromCol === 7)
  const whiteQueensideRookMoved = moveHistory.some(move => move.piece === 'R' && move.fromRow === 7 && move.fromCol === 0)
  const blackKingsideRookMoved = moveHistory.some(move => move.piece === 'r' && move.fromRow === 0 && move.fromCol === 7)
  const blackQueensideRookMoved = moveHistory.some(move => move.piece === 'r' && move.fromRow === 0 && move.fromCol === 0)

  if (!whiteKingMoved && !whiteKingsideRookMoved && board[7][4] === 'K' && board[7][7] === 'R') castling += 'K'
  if (!whiteKingMoved && !whiteQueensideRookMoved && board[7][4] === 'K' && board[7][0] === 'R') castling += 'Q'
  if (!blackKingMoved && !blackKingsideRookMoved && board[0][4] === 'k' && board[0][7] === 'r') castling += 'k'
  if (!blackKingMoved && !blackQueensideRookMoved && board[0][4] === 'k' && board[0][0] === 'r') castling += 'q'

  if (castling === '') castling = '-'
  fen += ` ${castling}`

  // Add en passant target square (simplified)
  fen += ' -'

  // Add halfmove clock and fullmove number (simplified)
  fen += ' 0'
  fen += ` ${Math.floor(moveHistory.length / 2) + 1}`

  return fen
}

// Convert chess engine move notation to our format
export const parseEngineMove = (moveStr) => {
  if (!moveStr || moveStr.length < 4) return null

  const fromFile = moveStr[0]
  const fromRank = moveStr[1]
  const toFile = moveStr[2]
  const toRank = moveStr[3]
  const promotion = moveStr[4] // if exists

  const fromCol = fromFile.charCodeAt(0) - 'a'.charCodeAt(0)
  const fromRow = 8 - parseInt(fromRank)
  const toCol = toFile.charCodeAt(0) - 'a'.charCodeAt(0)
  const toRow = 8 - parseInt(toRank)

  return {
    fromRow,
    fromCol,
    toRow,
    toCol,
    promotion: promotion || null
  }
}

// Get AI move from Chess API
export const getAIMove = async (board, currentPlayer, moveHistory = [], difficulty = 12) => {
  try {
    const fen = boardToFEN(board, currentPlayer, moveHistory)

    const response = await fetch('https://chess-api.com/v1', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fen: fen,
        depth: Math.min(difficulty, 18), // Max depth 18 for free tier
        maxThinkingTime: 50,
        variants: 1
      }),
    })

    if (!response.ok) {
      throw new Error(`Chess API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.move) {
      return parseEngineMove(data.move)
    }

    return null
  } catch (error) {
    console.error('Error getting AI move:', error)
    return null
  }
}

// Special moves implementation
export const canCastle = (board, color, side, moveHistory = []) => {
  const row = color === COLORS.WHITE ? 7 : 0
  const king = color === COLORS.WHITE ? 'K' : 'k'
  const rook = color === COLORS.WHITE ? 'R' : 'r'

  // Check if king is in original position
  if (board[row][4] !== king) return false

  // Check if king is in check
  if (isInCheck(board, color)) return false

  // Check if king or rook has moved
  const hasKingMoved = moveHistory.some(move =>
    move.piece === king && move.fromRow === row && move.fromCol === 4
  )
  if (hasKingMoved) return false

  if (side === 'kingside') {
    // Check if kingside rook is in position
    if (board[row][7] !== rook) return false

    // Check if rook has moved
    const hasRookMoved = moveHistory.some(move =>
      move.piece === rook && move.fromRow === row && move.fromCol === 7
    )
    if (hasRookMoved) return false

    // Check if squares between king and rook are empty
    if (board[row][5] !== null || board[row][6] !== null) return false

    // Check if king would pass through or end up in check
    const testBoard1 = board.map(r => [...r])
    testBoard1[row][5] = king
    testBoard1[row][4] = null
    if (isInCheck(testBoard1, color)) return false

    const testBoard2 = board.map(r => [...r])
    testBoard2[row][6] = king
    testBoard2[row][4] = null
    if (isInCheck(testBoard2, color)) return false

    return true
  } else if (side === 'queenside') {
    // Check if queenside rook is in position
    if (board[row][0] !== rook) return false

    // Check if rook has moved
    const hasRookMoved = moveHistory.some(move =>
      move.piece === rook && move.fromRow === row && move.fromCol === 0
    )
    if (hasRookMoved) return false

    // Check if squares between king and rook are empty
    if (board[row][1] !== null || board[row][2] !== null || board[row][3] !== null) return false

    // Check if king would pass through or end up in check
    const testBoard1 = board.map(r => [...r])
    testBoard1[row][3] = king
    testBoard1[row][4] = null
    if (isInCheck(testBoard1, color)) return false

    const testBoard2 = board.map(r => [...r])
    testBoard2[row][2] = king
    testBoard2[row][4] = null
    if (isInCheck(testBoard2, color)) return false

    return true
  }

  return false
}

export const performCastle = (board, color, side) => {
  const newBoard = board.map(row => [...row])
  const row = color === COLORS.WHITE ? 7 : 0
  const king = color === COLORS.WHITE ? 'K' : 'k'
  const rook = color === COLORS.WHITE ? 'R' : 'r'

  if (side === 'kingside') {
    newBoard[row][6] = king
    newBoard[row][5] = rook
    newBoard[row][4] = null
    newBoard[row][7] = null
  } else if (side === 'queenside') {
    newBoard[row][2] = king
    newBoard[row][3] = rook
    newBoard[row][4] = null
    newBoard[row][0] = null
  }

  return newBoard
}

export const canEnPassant = (board, fromRow, fromCol, toRow, toCol, moveHistory = []) => {
  const piece = board[fromRow][fromCol]
  if (getPieceType(piece) !== PIECE_TYPES.PAWN) return false

  const isWhite = isWhitePiece(piece)
  const direction = isWhite ? -1 : 1
  const expectedRow = isWhite ? 3 : 4

  // Check if pawn is in correct position for en passant
  if (fromRow !== expectedRow) return false

  // Check if move is diagonal
  if (Math.abs(toCol - fromCol) !== 1 || toRow - fromRow !== direction) return false

  // Check if target square is empty
  if (board[toRow][toCol] !== null) return false

  // Check if there's an enemy pawn next to our pawn
  const enemyPawn = isWhite ? 'p' : 'P'
  if (board[fromRow][toCol] !== enemyPawn) return false

  // Check if the enemy pawn just moved two squares
  if (moveHistory.length === 0) return false
  const lastMove = moveHistory[moveHistory.length - 1]

  return lastMove.piece === enemyPawn &&
         lastMove.toRow === fromRow &&
         lastMove.toCol === toCol &&
         Math.abs(lastMove.fromRow - lastMove.toRow) === 2
}

export const performEnPassant = (board, fromRow, fromCol, toRow, toCol) => {
  const newBoard = board.map(row => [...row])
  const piece = newBoard[fromRow][fromCol]

  newBoard[toRow][toCol] = piece
  newBoard[fromRow][fromCol] = null
  newBoard[fromRow][toCol] = null // Remove captured pawn

  return newBoard
}

export const needsPawnPromotion = (piece, toRow) => {
  if (getPieceType(piece) !== PIECE_TYPES.PAWN) return false

  const isWhite = isWhitePiece(piece)
  return (isWhite && toRow === 0) || (!isWhite && toRow === 7)
}

export const promotePawn = (board, row, col, promotionPiece = 'Q') => {
  const newBoard = board.map(r => [...r])
  const isWhite = isWhitePiece(newBoard[row][col])

  newBoard[row][col] = isWhite ? promotionPiece.toUpperCase() : promotionPiece.toLowerCase()

  return newBoard
}

// Enhanced move validation with special moves
export const isValidMoveWithSpecial = (board, fromRow, fromCol, toRow, toCol, moveHistory = []) => {
  const piece = board[fromRow][fromCol]
  if (!piece) return false

  // Check for castling
  if (getPieceType(piece) === PIECE_TYPES.KING) {
    const color = getPieceColor(piece)
    const rowDiff = Math.abs(toRow - fromRow)
    const colDiff = Math.abs(toCol - fromCol)

    if (rowDiff === 0 && colDiff === 2) {
      const side = toCol > fromCol ? 'kingside' : 'queenside'
      return canCastle(board, color, side, moveHistory)
    }
  }

  // Check for en passant
  if (getPieceType(piece) === PIECE_TYPES.PAWN) {
    if (canEnPassant(board, fromRow, fromCol, toRow, toCol, moveHistory)) {
      return true
    }
  }

  // Regular move validation
  return isValidMove(board, fromRow, fromCol, toRow, toCol)
}

export const makeSpecialMove = (board, fromRow, fromCol, toRow, toCol, moveHistory = []) => {
  const piece = board[fromRow][fromCol]
  if (!piece) return null

  // Handle castling
  if (getPieceType(piece) === PIECE_TYPES.KING) {
    const color = getPieceColor(piece)
    const rowDiff = Math.abs(toRow - fromRow)
    const colDiff = Math.abs(toCol - fromCol)

    if (rowDiff === 0 && colDiff === 2) {
      const side = toCol > fromCol ? 'kingside' : 'queenside'
      if (canCastle(board, color, side, moveHistory)) {
        return performCastle(board, color, side)
      }
    }
  }

  // Handle en passant
  if (getPieceType(piece) === PIECE_TYPES.PAWN) {
    if (canEnPassant(board, fromRow, fromCol, toRow, toCol, moveHistory)) {
      return performEnPassant(board, fromRow, fromCol, toRow, toCol)
    }
  }

  // Regular move
  return makeMove(board, fromRow, fromCol, toRow, toCol)
}
