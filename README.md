# Chess Game

A fully functional chess game built with React and JavaScript, featuring beautiful SVG pieces and comprehensive chess rule validation.

## Features

- **Complete Chess Implementation**: All standard chess rules including special moves
- **Beautiful SVG Pieces**: Hand-crafted SVG graphics for all chess pieces
- **Drag & Drop Interface**: Intuitive mouse-based piece movement
- **Move Validation**: Comprehensive validation for all piece types
- **AI Opponent**: Play against Stockfish 17 chess engine via Chess-API.com
- **Multiple Game Modes**:
  - Human vs Human (local multiplayer)
  - Human vs AI (play as White or Black)
- **AI Difficulty Levels**: Easy, Medium, Hard, and Expert (Depth 8-18)
- **Special Moves**:
  - Castling (kingside and queenside)
  - En passant capture
  - Pawn promotion (auto-promotes to Queen)
- **Game Status Detection**:
  - Check detection and warnings
  - Checkmate detection
  - Stalemate detection
- **Visual Feedback**:
  - Highlighted selected pieces
  - Valid move indicators during drag operations
  - Turn indicators
  - Game status messages
  - AI thinking indicator
- **Game Controls**:
  - Game mode selector
  - AI difficulty settings
  - New game button
  - Move counter
  - Current player indicator

## How to Play

### Game Modes
1. **Human vs Human**: Classic local multiplayer - two players take turns on the same computer
2. **Human vs AI**: Play against Stockfish 17 chess engine
   - Choose to play as White or Black
   - Select AI difficulty level (Easy to Expert)

### Playing the Game
1. **Starting**: White always moves first
2. **Moving Pieces**:
   - Click on a piece to select it, then click on the destination square
   - Or drag and drop pieces to their destination
3. **Valid Moves**: Only legal moves are allowed - invalid moves will be rejected
4. **Special Moves**:
   - **Castling**: Move the king two squares toward a rook, and the rook will automatically move
   - **En Passant**: Available when an opponent's pawn moves two squares and lands next to your pawn
   - **Pawn Promotion**: Pawns automatically promote to Queens when reaching the opposite end
5. **AI Games**: When playing against AI, wait for the "🤖 AI is thinking..." indicator
6. **Game End**: The game detects checkmate and stalemate automatically

## Development

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Building for Production
```bash
npm run build
```

### Testing
The game includes basic logic tests:
```bash
node src/test/chessLogic.test.js
```

## Technical Details

### Built With
- **React 18**: Modern React with hooks for state management
- **Vite**: Fast development server and build tool
- **CSS Grid**: For precise board layout
- **SVG Graphics**: Scalable vector graphics for chess pieces
- **Chess-API.com**: Free Stockfish 17 chess engine API for AI opponent

### Architecture
- **Component-Based**: Modular React components for maintainability
- **Separation of Concerns**: Game logic separated from UI components
- **Comprehensive Validation**: All chess rules implemented in dedicated logic module
- **External AI Integration**: Uses Chess-API.com for powerful AI opponent

### Key Components
- `ChessBoard.jsx`: Main game component handling UI, user interactions, and AI integration
- `ChessPieces.jsx`: SVG definitions for all chess pieces
- `chessLogic.js`: Complete chess rule validation, game state management, and AI communication

## Game Rules Implemented

- ✅ Pawn movement (1 or 2 squares from start, diagonal capture)
- ✅ Rook movement (horizontal and vertical)
- ✅ Bishop movement (diagonal)
- ✅ Knight movement (L-shaped)
- ✅ Queen movement (combination of rook and bishop)
- ✅ King movement (one square in any direction)
- ✅ Castling (both kingside and queenside)
- ✅ En passant capture
- ✅ Pawn promotion
- ✅ Check detection
- ✅ Checkmate detection
- ✅ Stalemate detection
- ✅ Turn-based gameplay
- ✅ Move validation preventing self-check

## License

This project is open source and available under the MIT License.
