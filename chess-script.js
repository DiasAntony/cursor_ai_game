class ChessGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.whiteKingPos = { row: 7, col: 4 };
        this.blackKingPos = { row: 0, col: 4 };
        this.capturedPieces = {
            white: [],
            black: []
        };
        
        this.pieceSymbols = {
            white: {
                king: '♔',
                queen: '♕',
                rook: '♖',
                bishop: '♗',
                knight: '♘',
                pawn: '♙'
            },
            black: {
                king: '♚',
                queen: '♛',
                rook: '♜',
                bishop: '♝',
                knight: '♞',
                pawn: '♟'
            }
        };
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.renderBoard();
        this.setupEventListeners();
        this.updateMessage("White to move");
        this.updateCapturedPieces();
    }
    
    createBoard() {
        // Initialize empty board
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Set up black pieces (row 0 and 1)
        this.board[0][0] = { type: 'rook', color: 'black' };
        this.board[0][1] = { type: 'knight', color: 'black' };
        this.board[0][2] = { type: 'bishop', color: 'black' };
        this.board[0][3] = { type: 'queen', color: 'black' };
        this.board[0][4] = { type: 'king', color: 'black' };
        this.board[0][5] = { type: 'bishop', color: 'black' };
        this.board[0][6] = { type: 'knight', color: 'black' };
        this.board[0][7] = { type: 'rook', color: 'black' };
        
        for (let col = 0; col < 8; col++) {
            this.board[1][col] = { type: 'pawn', color: 'black' };
        }
        
        // Set up white pieces (row 6 and 7)
        for (let col = 0; col < 8; col++) {
            this.board[6][col] = { type: 'pawn', color: 'white' };
        }
        
        this.board[7][0] = { type: 'rook', color: 'white' };
        this.board[7][1] = { type: 'knight', color: 'white' };
        this.board[7][2] = { type: 'bishop', color: 'white' };
        this.board[7][3] = { type: 'queen', color: 'white' };
        this.board[7][4] = { type: 'king', color: 'white' };
        this.board[7][5] = { type: 'bishop', color: 'white' };
        this.board[7][6] = { type: 'knight', color: 'white' };
        this.board[7][7] = { type: 'rook', color: 'white' };
    }
    
    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                const isLight = (row + col) % 2 === 0;
                square.className = `square ${isLight ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceSymbol = this.pieceSymbols[piece.color][piece.type];
                    const pieceElement = document.createElement('div');
                    pieceElement.className = 'piece';
                    pieceElement.textContent = pieceSymbol;
                    square.appendChild(pieceElement);
                }
                
                square.addEventListener('click', () => this.handleSquareClick(row, col));
                boardElement.appendChild(square);
            }
        }
        
        this.updateCheckIndicators();
        this.updateUI();
    }
    
    handleSquareClick(row, col) {
        if (this.gameOver) return;
        
        const piece = this.board[row][col];
        
        // If a square is selected
        if (this.selectedSquare) {
            const [selectedRow, selectedCol] = this.selectedSquare;
            const validMoves = this.getValidMoves(selectedRow, selectedCol);
            
            // Check if clicked square is a valid move
            const moveKey = `${row}-${col}`;
            if (validMoves.includes(moveKey)) {
                this.makeMove(selectedRow, selectedCol, row, col);
                this.selectedSquare = null;
                this.clearHighlights();
                return;
            }
            
            // If clicking own piece, select it instead
            if (piece && piece.color === this.currentPlayer) {
                this.selectedSquare = [row, col];
                this.clearHighlights();
                this.highlightValidMoves(row, col);
                return;
            }
            
            // Deselect
            this.selectedSquare = null;
            this.clearHighlights();
        }
        
        // Select piece if it's current player's piece
        if (piece && piece.color === this.currentPlayer) {
            this.selectedSquare = [row, col];
            this.highlightSquare(row, col);
            this.highlightValidMoves(row, col);
        }
    }
    
    highlightSquare(row, col) {
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (square) square.classList.add('selected');
    }
    
    highlightValidMoves(row, col) {
        const validMoves = this.getValidMoves(row, col);
        
        validMoves.forEach(move => {
            const [moveRow, moveCol] = move.split('-').map(Number);
            const square = document.querySelector(`[data-row="${moveRow}"][data-col="${moveCol}"]`);
            if (square) {
                const targetPiece = this.board[moveRow][moveCol];
                if (targetPiece) {
                    square.classList.add('valid-capture');
                } else {
                    square.classList.add('valid-move');
                }
            }
        });
    }
    
    clearHighlights() {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('selected', 'valid-move', 'valid-capture');
        });
    }
    
    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        let moves = [];
        
        switch (piece.type) {
            case 'pawn':
                moves = this.getPawnMoves(row, col, piece.color);
                break;
            case 'rook':
                moves = this.getRookMoves(row, col, piece.color);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col, piece.color);
                break;
            case 'bishop':
                moves = this.getBishopMoves(row, col, piece.color);
                break;
            case 'queen':
                moves = [...this.getRookMoves(row, col, piece.color), 
                         ...this.getBishopMoves(row, col, piece.color)];
                break;
            case 'king':
                moves = this.getKingMoves(row, col, piece.color);
                break;
        }
        
        // Filter out moves that would put own king in check
        return moves.filter(move => {
            const [newRow, newCol] = move.split('-').map(Number);
            return !this.wouldBeInCheck(row, col, newRow, newCol, piece.color);
        });
    }
    
    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;
        
        // Move forward one square
        if (this.isInBounds(row + direction, col) && !this.board[row + direction][col]) {
            moves.push(`${row + direction}-${col}`);
            
            // Move forward two squares from start position
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push(`${row + 2 * direction}-${col}`);
            }
        }
        
        // Capture diagonally
        for (const colOffset of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + colOffset;
            if (this.isInBounds(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (targetPiece && targetPiece.color !== color) {
                    moves.push(`${newRow}-${newCol}`);
                }
            }
        }
        
        return moves;
    }
    
    getRookMoves(row, col, color) {
        const moves = [];
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        
        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dRow * i;
                const newCol = col + dCol * i;
                
                if (!this.isInBounds(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push(`${newRow}-${newCol}`);
                } else {
                    if (targetPiece.color !== color) {
                        moves.push(`${newRow}-${newCol}`);
                    }
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getKnightMoves(row, col, color) {
        const moves = [];
        const offsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], 
                        [1, -2], [1, 2], [2, -1], [2, 1]];
        
        for (const [dRow, dCol] of offsets) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push(`${newRow}-${newCol}`);
                }
            }
        }
        
        return moves;
    }
    
    getBishopMoves(row, col, color) {
        const moves = [];
        const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
        
        for (const [dRow, dCol] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dRow * i;
                const newCol = col + dCol * i;
                
                if (!this.isInBounds(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push(`${newRow}-${newCol}`);
                } else {
                    if (targetPiece.color !== color) {
                        moves.push(`${newRow}-${newCol}`);
                    }
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getKingMoves(row, col, color) {
        const moves = [];
        const offsets = [[-1, -1], [-1, 0], [-1, 1], [0, -1], 
                        [0, 1], [1, -1], [1, 0], [1, 1]];
        
        for (const [dRow, dCol] of offsets) {
            const newRow = row + dRow;
            const newCol = col + dCol;
            
            if (this.isInBounds(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || targetPiece.color !== color) {
                    moves.push(`${newRow}-${newCol}`);
                }
            }
        }
        
        return moves;
    }
    
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        // Add captured piece to the list
        if (capturedPiece) {
            this.capturedPieces[capturedPiece.color].push({
                type: capturedPiece.type,
                symbol: this.pieceSymbols[capturedPiece.color][capturedPiece.type]
            });
        }
        
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        // Update king position
        if (piece.type === 'king') {
            if (piece.color === 'white') {
                this.whiteKingPos = { row: toRow, col: toCol };
            } else {
                this.blackKingPos = { row: toRow, col: toCol };
            }
        }
        
        // Pawn promotion (simple: auto-promote to queen)
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.board[toRow][toCol].type = 'queen';
        }
        
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.renderBoard();
        this.updateCapturedPieces();
        this.checkGameState();
    }
    
    isInBounds(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
    
    isInCheck(color) {
        const kingPos = color === 'white' ? this.whiteKingPos : this.blackKingPos;
        const opponentColor = color === 'white' ? 'black' : 'white';
        
        // Check if any opponent piece can attack the king
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    const moves = this.getPossibleMoves(row, col, piece);
                    if (moves.includes(`${kingPos.row}-${kingPos.col}`)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    getPossibleMoves(row, col, piece) {
        // Get moves without check validation (for check detection)
        switch (piece.type) {
            case 'pawn':
                return this.getPawnMoves(row, col, piece.color);
            case 'rook':
                return this.getRookMoves(row, col, piece.color);
            case 'knight':
                return this.getKnightMoves(row, col, piece.color);
            case 'bishop':
                return this.getBishopMoves(row, col, piece.color);
            case 'queen':
                return [...this.getRookMoves(row, col, piece.color), 
                       ...this.getBishopMoves(row, col, piece.color)];
            case 'king':
                return this.getKingMoves(row, col, piece.color);
            default:
                return [];
        }
    }
    
    wouldBeInCheck(fromRow, fromCol, toRow, toCol, color) {
        // Temporarily make the move
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = null;
        
        // Update king position temporarily
        let kingPosBackup = null;
        if (movingPiece.type === 'king') {
            if (color === 'white') {
                kingPosBackup = {...this.whiteKingPos};
                this.whiteKingPos = { row: toRow, col: toCol };
            } else {
                kingPosBackup = {...this.blackKingPos};
                this.blackKingPos = { row: toRow, col: toCol };
            }
        }
        
        const inCheck = this.isInCheck(color);
        
        // Restore the board
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;
        
        if (movingPiece.type === 'king') {
            if (color === 'white') {
                this.whiteKingPos = kingPosBackup;
            } else {
                this.blackKingPos = kingPosBackup;
            }
        }
        
        return inCheck;
    }
    
    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    if (validMoves.length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    checkGameState() {
        if (this.isInCheck(this.currentPlayer)) {
            if (!this.hasValidMoves(this.currentPlayer)) {
                // Checkmate
                const winner = this.currentPlayer === 'white' ? 'Black' : 'White';
                this.gameOver = true;
                this.updateMessage(`Checkmate! ${winner} wins!`, 'checkmate');
                this.showModal(`Checkmate!`, `${winner} wins!`);
                return;
            }
            // Check
            this.updateMessage(`${this.currentPlayer === 'white' ? 'White' : 'Black'} is in check!`, 'check');
            return;
        }
        
        if (!this.hasValidMoves(this.currentPlayer)) {
            // Stalemate
            this.gameOver = true;
            this.updateMessage("Stalemate! The game is a draw.", 'stalemate');
            this.showModal("Stalemate!", "The game is a draw.");
            return;
        }
        
        this.updateMessage(`${this.currentPlayer === 'white' ? 'White' : 'Black'} to move`);
    }
    
    updateCheckIndicators() {
        // Remove existing check indicators
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('in-check');
        });
        
        // Add check indicator if king is in check
        if (this.isInCheck('white')) {
            const square = document.querySelector(`[data-row="${this.whiteKingPos.row}"][data-col="${this.whiteKingPos.col}"]`);
            if (square) square.classList.add('in-check');
        }
        
        if (this.isInCheck('black')) {
            const square = document.querySelector(`[data-row="${this.blackKingPos.row}"][data-col="${this.blackKingPos.col}"]`);
            if (square) square.classList.add('in-check');
        }
    }
    
    updateUI() {
        document.getElementById('current-turn').textContent = 
            this.currentPlayer === 'white' ? 'White' : 'Black';
        document.getElementById('game-status').textContent = 
            this.gameOver ? 'Game Over' : 'Playing';
    }
    
    updateMessage(text, type = '') {
        const message = document.getElementById('message');
        message.textContent = text;
        message.className = 'message' + (type ? ` ${type}` : '');
    }
    
    showModal(title, message) {
        const modal = document.getElementById('win-modal');
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-message').textContent = message;
        modal.classList.add('show');
    }
    
    hideModal() {
        const modal = document.getElementById('win-modal');
        modal.classList.remove('show');
    }
    
    updateCapturedPieces() {
        // Sort captured pieces by value (Queen > Rook > Bishop > Knight > Pawn)
        const pieceValue = { queen: 5, rook: 4, bishop: 3, knight: 2, pawn: 1 };
        
        const sortPieces = (pieces) => {
            return pieces.sort((a, b) => (pieceValue[b.type] || 0) - (pieceValue[a.type] || 0));
        };
        
        // Update white captured pieces (captured by black)
        const whiteCapturedContainer = document.getElementById('captured-white');
        whiteCapturedContainer.innerHTML = '';
        sortPieces(this.capturedPieces.white).forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = piece.symbol;
            pieceElement.title = piece.type.charAt(0).toUpperCase() + piece.type.slice(1);
            whiteCapturedContainer.appendChild(pieceElement);
        });
        
        // Update black captured pieces (captured by white)
        const blackCapturedContainer = document.getElementById('captured-black');
        blackCapturedContainer.innerHTML = '';
        sortPieces(this.capturedPieces.black).forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'captured-piece';
            pieceElement.textContent = piece.symbol;
            pieceElement.title = piece.type.charAt(0).toUpperCase() + piece.type.slice(1);
            blackCapturedContainer.appendChild(pieceElement);
        });
    }
    
    reset() {
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameOver = false;
        this.whiteKingPos = { row: 7, col: 4 };
        this.blackKingPos = { row: 0, col: 4 };
        this.capturedPieces = {
            white: [],
            black: []
        };
        this.createBoard();
        this.renderBoard();
        this.updateCapturedPieces();
        this.updateMessage("White to move");
        this.hideModal();
    }
    
    setupEventListeners() {
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.reset();
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.reset();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.reset();
        });
    }
}

// Initialize the game when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});

