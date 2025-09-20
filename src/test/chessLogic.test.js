// Simple test file to verify chess logic
import { 
  initialBoard, 
  isValidMove, 
  makeMove, 
  isInCheck, 
  getPieceColor, 
  COLORS,
  canCastle,
  canEnPassant,
  needsPawnPromotion
} from '../utils/chessLogic.js'

// Test basic pawn moves
console.log('Testing basic pawn moves...')
const testBoard1 = JSON.parse(JSON.stringify(initialBoard))

// Test white pawn moving one square
const pawnMove1 = isValidMove(testBoard1, 6, 4, 5, 4) // e2 to e3
console.log('White pawn e2-e3:', pawnMove1) // Should be true

// Test white pawn moving two squares from start
const pawnMove2 = isValidMove(testBoard1, 6, 4, 4, 4) // e2 to e4
console.log('White pawn e2-e4:', pawnMove2) // Should be true

// Test invalid pawn move (three squares)
const pawnMove3 = isValidMove(testBoard1, 6, 4, 3, 4) // e2 to e5
console.log('White pawn e2-e5 (invalid):', pawnMove3) // Should be false

// Test knight moves
console.log('\nTesting knight moves...')
const knightMove1 = isValidMove(testBoard1, 7, 1, 5, 2) // Nb1-c3
console.log('Knight b1-c3:', knightMove1) // Should be true

const knightMove2 = isValidMove(testBoard1, 7, 1, 5, 0) // Nb1-a3
console.log('Knight b1-a3:', knightMove2) // Should be true

// Test invalid knight move
const knightMove3 = isValidMove(testBoard1, 7, 1, 5, 1) // Nb1-b3 (invalid)
console.log('Knight b1-b3 (invalid):', knightMove3) // Should be false

// Test piece color detection
console.log('\nTesting piece color detection...')
console.log('White pawn color:', getPieceColor('P')) // Should be 'white'
console.log('Black pawn color:', getPieceColor('p')) // Should be 'black'
console.log('Null piece color:', getPieceColor(null)) // Should be null

// Test making moves
console.log('\nTesting move execution...')
let testBoard2 = JSON.parse(JSON.stringify(initialBoard))
testBoard2 = makeMove(testBoard2, 6, 4, 4, 4) // e2-e4
console.log('After e2-e4, e4 square:', testBoard2[4][4]) // Should be 'P'
console.log('After e2-e4, e2 square:', testBoard2[6][4]) // Should be null

// Test check detection
console.log('\nTesting check detection...')
// Create a simple check scenario
const checkBoard = [
  ['r', null, null, null, 'k', null, null, 'r'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, 'Q', null, null, null], // White queen attacking black king
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, 'K', null, null, null]
]

const blackInCheck = isInCheck(checkBoard, COLORS.BLACK)
console.log('Black king in check:', blackInCheck) // Should be true

const whiteInCheck = isInCheck(checkBoard, COLORS.WHITE)
console.log('White king in check:', whiteInCheck) // Should be false

// Test pawn promotion detection
console.log('\nTesting pawn promotion...')
const promotionNeeded1 = needsPawnPromotion('P', 0) // White pawn reaching rank 8
console.log('White pawn promotion needed:', promotionNeeded1) // Should be true

const promotionNeeded2 = needsPawnPromotion('p', 7) // Black pawn reaching rank 1
console.log('Black pawn promotion needed:', promotionNeeded2) // Should be true

const promotionNeeded3 = needsPawnPromotion('P', 1) // White pawn not at promotion rank
console.log('White pawn promotion not needed:', promotionNeeded3) // Should be false

console.log('\nAll tests completed!')

// Export for potential use in other test files
export {
  testBoard1,
  testBoard2,
  checkBoard
}
