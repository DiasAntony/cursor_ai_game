class SnakeLadderGame {
    constructor() {
        this.boardSize = 100;
        this.currentPosition = 1;
        this.rolls = 0;
        this.isRolling = false;
        this.gameWon = false;
        
        // Snakes: [start, end] - snakes go down
        this.snakes = {
            16: 6,
            47: 26,
            49: 11,
            56: 53,
            62: 19,
            64: 60,
            87: 24,
            93: 73,
            95: 75,
            98: 78
        };
        
        // Ladders: [start, end] - ladders go up
        this.ladders = {
            1: 38,
            4: 14,
            9: 31,
            21: 42,
            28: 84,
            36: 44,
            51: 67,
            71: 91,
            80: 100
        };
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.renderBoard();
        this.setupEventListeners();
        this.updatePlayerPosition();
        this.updateMessage("Roll the dice to start!");
    }
    
    createBoard() {
        const board = document.getElementById('game-board');
        board.innerHTML = '';
        
        // Create board from 100 to 1 (zigzag pattern)
        for (let row = 9; row >= 0; row--) {
            const isEvenRow = row % 2 === 0;
            const start = isEvenRow ? (row * 10) + 1 : (row + 1) * 10;
            const end = isEvenRow ? (row + 1) * 10 : (row * 10) + 1;
            const step = isEvenRow ? 1 : -1;
            
            for (let i = start; isEvenRow ? i <= end : i >= end; i += step) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.textContent = i;
                cell.dataset.position = i;
                
                // Mark special cells
                if (i === 1) {
                    cell.classList.add('start');
                } else if (i === 100) {
                    cell.classList.add('finish');
                }
                
                if (this.snakes[i]) {
                    cell.classList.add('snake-start');
                }
                if (this.ladders[i]) {
                    cell.classList.add('ladder-start');
                }
                if (Object.values(this.snakes).includes(i)) {
                    cell.classList.add('snake-end');
                }
                if (Object.values(this.ladders).includes(i)) {
                    cell.classList.add('ladder-end');
                }
                
                board.appendChild(cell);
            }
        }
        
        this.drawSnakesAndLadders();
    }
    
    drawSnakesAndLadders() {
        const board = document.getElementById('game-board');
        
        // Draw snakes
        Object.entries(this.snakes).forEach(([start, end]) => {
            const startCell = board.querySelector(`[data-position="${start}"]`);
            const endCell = board.querySelector(`[data-position="${end}"]`);
            
            if (startCell && endCell) {
                const line = document.createElement('div');
                line.className = 'snake-line';
                
                const startRect = startCell.getBoundingClientRect();
                const endRect = endCell.getBoundingClientRect();
                const boardRect = board.getBoundingClientRect();
                
                const x1 = startRect.left + startRect.width / 2 - boardRect.left;
                const y1 = startRect.top + startRect.height / 2 - boardRect.top;
                const x2 = endRect.left + endRect.width / 2 - boardRect.left;
                const y2 = endRect.top + endRect.height / 2 - boardRect.top;
                
                const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
                const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
                
                line.style.width = length + 'px';
                line.style.height = '3px';
                line.style.left = x1 + 'px';
                line.style.top = y1 + 'px';
                line.style.transform = `rotate(${angle}deg)`;
                line.style.transformOrigin = '0 50%';
                
                board.appendChild(line);
            }
        });
        
        // Draw ladders
        Object.entries(this.ladders).forEach(([start, end]) => {
            const startCell = board.querySelector(`[data-position="${start}"]`);
            const endCell = board.querySelector(`[data-position="${end}"]`);
            
            if (startCell && endCell) {
                const line = document.createElement('div');
                line.className = 'ladder-line';
                
                const startRect = startCell.getBoundingClientRect();
                const endRect = endCell.getBoundingClientRect();
                const boardRect = board.getBoundingClientRect();
                
                const x1 = startRect.left + startRect.width / 2 - boardRect.left;
                const y1 = startRect.top + startRect.height / 2 - boardRect.top;
                const x2 = endRect.left + endRect.width / 2 - boardRect.left;
                const y2 = endRect.top + endRect.height / 2 - boardRect.top;
                
                const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
                const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
                
                line.style.width = length + 'px';
                line.style.height = '3px';
                line.style.left = x1 + 'px';
                line.style.top = y1 + 'px';
                line.style.transform = `rotate(${angle}deg)`;
                line.style.transformOrigin = '0 50%';
                
                board.appendChild(line);
            }
        });
    }
    
    renderBoard() {
        // Board is already created in createBoard
    }
    
    rollDice() {
        if (this.isRolling || this.gameWon) return;
        
        this.isRolling = true;
        const rollBtn = document.getElementById('roll-btn');
        rollBtn.disabled = true;
        
        const dice = document.getElementById('dice');
        dice.classList.add('rolling');
        
        // Animate dice
        let animationCount = 0;
        const animateDice = setInterval(() => {
            const randomValue = Math.floor(Math.random() * 6) + 1;
            dice.textContent = this.getDiceEmoji(randomValue);
            animationCount++;
            
            if (animationCount >= 10) {
                clearInterval(animateDice);
                const finalValue = Math.floor(Math.random() * 6) + 1;
                dice.textContent = this.getDiceEmoji(finalValue);
                dice.classList.remove('rolling');
                
                this.movePlayer(finalValue);
            }
        }, 50);
    }
    
    getDiceEmoji(value) {
        const diceEmojis = ['🎲', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        return diceEmojis[value] || '🎲';
    }
    
    movePlayer(steps) {
        this.rolls++;
        const newPosition = Math.min(this.currentPosition + steps, 100);
        
        this.updateMessage(`Rolled ${steps}! Moving to position ${newPosition}...`);
        
        setTimeout(() => {
            this.currentPosition = newPosition;
            
            // Check for snake or ladder
            if (this.snakes[this.currentPosition]) {
                const oldPos = this.currentPosition;
                this.currentPosition = this.snakes[this.currentPosition];
                this.updatePlayerPosition();
                this.updateMessage(`🐍 Snake! Slid down from ${oldPos} to ${this.currentPosition}`, 'snake');
            } else if (this.ladders[this.currentPosition]) {
                const oldPos = this.currentPosition;
                this.currentPosition = this.ladders[this.currentPosition];
                this.updatePlayerPosition();
                this.updateMessage(`🪜 Ladder! Climbed up from ${oldPos} to ${this.currentPosition}`, 'ladder');
            } else {
                this.updatePlayerPosition();
                this.updateMessage(`Moved to position ${this.currentPosition}`);
            }
            
            // Check win condition
            if (this.currentPosition === 100) {
                this.gameWon = true;
                setTimeout(() => {
                    this.showWinModal();
                }, 1000);
                this.updateMessage('🎉 You won! Reached position 100!', 'win');
            }
            
            this.isRolling = false;
            const rollBtn = document.getElementById('roll-btn');
            rollBtn.disabled = false;
            
            this.updateRolls();
        }, 500);
    }
    
    updatePlayerPosition() {
        const board = document.getElementById('game-board');
        const player = document.getElementById('player');
        const currentCell = board.querySelector(`[data-position="${this.currentPosition}"]`);
        
        if (currentCell) {
            const boardRect = board.getBoundingClientRect();
            const cellRect = currentCell.getBoundingClientRect();
            
            player.style.left = (cellRect.left - boardRect.left + cellRect.width / 2 - 20) + 'px';
            player.style.top = (cellRect.top - boardRect.top + cellRect.height / 2 - 20) + 'px';
        }
        
        document.getElementById('player-position').textContent = this.currentPosition;
    }
    
    updateMessage(text, type = '') {
        const message = document.getElementById('message');
        message.textContent = text;
        message.className = 'message' + (type ? ` ${type}` : '');
    }
    
    updateRolls() {
        document.getElementById('rolls').textContent = this.rolls;
    }
    
    showWinModal() {
        const modal = document.getElementById('win-modal');
        document.getElementById('win-rolls').textContent = this.rolls;
        modal.classList.add('show');
    }
    
    hideWinModal() {
        const modal = document.getElementById('win-modal');
        modal.classList.remove('show');
    }
    
    reset() {
        this.currentPosition = 1;
        this.rolls = 0;
        this.isRolling = false;
        this.gameWon = false;
        
        this.updatePlayerPosition();
        this.updateRolls();
        this.updateMessage("Roll the dice to start!");
        this.hideWinModal();
        
        const rollBtn = document.getElementById('roll-btn');
        rollBtn.disabled = false;
        
        const dice = document.getElementById('dice');
        dice.textContent = '🎲';
    }
    
    setupEventListeners() {
        document.getElementById('roll-btn').addEventListener('click', () => {
            this.rollDice();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.reset();
        });
        
        // Resize handler to reposition player when window resizes
        window.addEventListener('resize', () => {
            setTimeout(() => {
                this.updatePlayerPosition();
            }, 100);
        });
        
        // Initial position update after board renders
        setTimeout(() => {
            this.updatePlayerPosition();
        }, 100);
    }
}

// Initialize the game when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new SnakeLadderGame();
});

