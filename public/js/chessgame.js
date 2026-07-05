
const chess=new Chess();
const board=document.getElementById('chessboard');
let draggedPiece=null;
let playerRole=null;
let sourceSquare=null;

// Remove the top-level document.getElementById calls for buttons
// Wrap everything that needs the DOM in a DOMContentLoaded listener
document.addEventListener("DOMContentLoaded", () => {
    
    // Now select them AFTER the HTML is loaded
  
    const btn = document.getElementById("start-btn");

    // Re-attach your logic here
    
    if (btn) {
        btn.addEventListener("click", () => {
            gsap.to(btn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
            showScreen(setupScreen);
        });
    }
});
const whitePlayer =
document.getElementById("white-player");

const blackPlayer =
document.getElementById("black-player");

const turnIndicator =
document.getElementById("turn-indicator");
const gameResult =
document.getElementById("game-result");
const loadingScreen = document.getElementById("loading-screen");
const waitingScreen = document.getElementById("waiting-screen");
const gameScreen = document.getElementById("game-screen");
const countdownScreen = document.getElementById("countdown-screen");
const gameoverScreen = document.getElementById("gameover-screen");
const countdown = document.getElementById("countdown");
const searchScreen =
document.getElementById("search-screen");
const setupScreen =
document.getElementById("setup-screen");
const introScreen =
document.getElementById("intro-screen");
const landingScreen =
document.getElementById("landing-screen");
// const roomFullScreen = document.getElementById("room-full-screen");
function playIntro(){

const tl = gsap.timeline();

tl.to("#intro-line",{

    width:"320px",
    duration:1,
    ease:"power2.out"

})

.fromTo("#intro-logo",

{
    opacity:0,
    scale:0.6
},

{
    opacity:1,
    scale:1,
    duration:0.8
})

.fromTo("#intro-text",

{
    opacity:0,
    y:20
},

{
    opacity:1,
    y:0,
    duration:0.6
})

.to("#intro-screen",{

    opacity:0,
    duration:1,
    delay:1,

    onComplete(){

        introScreen.classList.add("hidden");
        showScreen(landingScreen);
        gsap.set("#start-btn",{
    scale:1,
    opacity:1
});

    }

});
tl.to(".floating-piece",{

    y:-25,

    duration:3,

    repeat:-1,

    yoyo:true,

    ease:"sine.inOut",

    stagger:0.5

});

}






    const btn = document.getElementById("start-btn");






let socket;
let playerName="";
let playBtn=document.getElementById("play-btn")

playBtn.addEventListener("click",()=>{

 playerName=document.getElementById("player-name").value.trim();

 if(playerName===""){
     alert("Enter your name");
     return;
 }

const color=document.querySelector(
'input[name="color"]:checked'
).value;

if(!socket){
    socket=io();
    initializeSocket();
}

socket.emit("joinGame",{

name:playerName,
color

});

showScreen(searchScreen);

});
// .addEventListener("click",()=>{

//     playerName=document.getElementById("player-name").value.trim();

//     if(playerName===""){
//         alert("Enter your name");
//         return;
//     }

//     const color=document.querySelector(
//         'input[name="color"]:checked'
//     ).value;

//     socket=io();

//     initializeSocket();

//     socket.emit("joinGame",{

//         name:playerName,
//         color:color

//     });

//     showScreen(searchScreen);

// });
const showScreen = (screen) => {
 loadingScreen.classList.add("hidden");
landingScreen.classList.add("hidden");
setupScreen.classList.add("hidden");
waitingScreen.classList.add("hidden");
countdownScreen.classList.add("hidden");
gameScreen.classList.add("hidden");
gameoverScreen.classList.add("hidden");
searchScreen.classList.add("hidden");
    // roomFullScreen.classList.add("hidden");

    screen.classList.remove("hidden");
    if(screen===setupScreen){
        gsap.set("#play-btn", { scale: 1, clearProps: "transform" });

        gsap.from("#setup-card",{
    scale:0.7,
    opacity:0,
    duration:0.8,
    ease:"back.out(1.7)"
});

gsap.from("#player-name",{
    y:20,
    opacity:0,
    duration:0.5,
    delay:0.3
});

gsap.fromTo("#play-btn",
    { scale: 0 },
    {
        scale: 1,
        delay: 0.6,
        duration: 0.6,
        ease: "elastic.out(1, 0.5)",
        clearProps: "transform"
    }
);
    }

    if(screen===searchScreen){

    gsap.to("#search-piece",{

        y:-20,

        duration:1.2,

        repeat:-1,

        yoyo:true,

        ease:"sine.inOut"

    });
    gsap.to(".dot",{

    opacity:0.2,

    duration:0.5,

    stagger:0.2,

    repeat:-1,

    yoyo:true

});

}
    if(screen===landingScreen){
       

// btn.addEventListener("click", () => {

//     gsap.to(btn,{
//         scale:0.95,
//         duration:0.1,
//         yoyo:true,
//         repeat:1
//     });

//     showScreen(setupScreen);

// });

// btn.addEventListener("mouseenter",()=>{

//     gsap.to(btn,{
//         scale:1.08,
//         duration:0.2
//     });

// });
// btn.addEventListener("mouseleave",()=>{

//     gsap.to(btn,{
//         scale:1,
//         duration:0.2
//     });

// });


gsap.from("#landing-screen div",{

    scale:0.8,

    opacity:0,

    duration:1,

    ease:"back.out(1.7)"

});

gsap.from("#landing-screen h1",{

    y:-50,

    opacity:0,

    duration:0.8,

    delay:0.2

});

gsap.from("#landing-screen p",{

    opacity:0,

    duration:0.8,

    delay:0.5

});

gsap.fromTo(
    "#start-btn",
    {
        scale:0
    },
    {
        scale:1,
        duration:0.7,
        delay:0.8,
        ease:"back.out(1.7)"
    }
);
}
   gsap.from(screen,{
    opacity:0,
    y:40,
    duration:0.6,
    ease:"power2.out"
});
};


playIntro();

function initializeSocket() {
    socket.on("waiting", () => {
    showScreen(waitingScreen);
});
socket.on("updateBoard",(fen)=>{

    chess.load(fen);

    renderBoard();
    if(chess.turn()==="w"){

    turnIndicator.innerText="White";

    turnIndicator.className=
    "text-green-400 font-bold";

}
else{

    turnIndicator.innerText="Black";

    turnIndicator.className=
    "text-yellow-400 font-bold";

}

    gsap.from(".piece",{
        scale:0.7,
        duration:0.2,
        stagger:0.01
    });

});
socket.on("players",(players)=>{

    whitePlayer.innerText=players.white;
    blackPlayer.innerText=players.black;

});
socket.on("gameStart", () => {
    showScreen(countdownScreen);

    let count = 3;
    let countdowntimer;
clearInterval(countdowntimer);

 countdowntimer = setInterval(() => {

    countdown.innerText = count;

   gsap.fromTo(
"#countdown",
{
    scale:0.2,
    opacity:0
},
{
    scale:1,
    opacity:1,
    duration:0.35,
    ease:"back.out(1.7)"
});

    count--;

    if(count < 0){
        clearInterval(countdowntimer);
       
        showScreen(gameScreen);

gsap.from("#chessboard",{
    scale:0.5,
    opacity:0,
    
    duration:0.8,
    ease:"power3.out"
});
    }

},1000);

});



socket.on("gameOver",(winner)=>{

    if(winner==="Draw"){

        gameResult.innerText="Game Draw";

    }else{

        gameResult.innerText=`${winner} Wins!`;

    }

    showScreen(gameoverScreen);
   
gsap.from("#gameover-screen h1",{
    scale:0.8,
    opacity:0,
    duration:0.6
});

});
socket.on("opponentLeft", () => {

    gameResult.innerText = "Opponent left the game";
    showScreen(gameoverScreen);

    setTimeout(() => {
        showScreen(waitingScreen);
    }, 3000);

});

socket.on("playerRole",(role)=>{

    playerRole=role;

    if(role==="w"){

        whitePlayer.innerText = playerName;
        blackPlayer.innerText = "Waiting...";

    }else{

        blackPlayer.innerText = playerName;
        whitePlayer.innerText = "Waiting...";

    }

    renderBoard();

});

socket.on('spectatorRole',(role)=>{
    playerRole=null;
    renderBoard();
})
socket.on("invalidMove",()=>{
    alert("Invalid move");
});


}









const renderBoard=()=>{
    const boardhtml=chess.board();
    board.innerHTML='';
    boardhtml.forEach((row,rowIndex)=>{
        row.forEach((square,squareIndex)=>{
            const squareDiv=document.createElement('div');
            squareDiv.classList.add('square', (rowIndex+squareIndex)%2===0?'light':'dark');
            squareDiv.dataset.row=rowIndex;
            squareDiv.dataset.col=squareIndex;
            if(square)
            {
                const piecediv=document.createElement('div');
                piecediv.classList.add('piece', square.color==='w'?'white':'black');
                piecediv.innerText=getPieceAtSquare(square);
                piecediv.draggable=playerRole===square.color;
                piecediv.addEventListener('dragstart',(e)=>{
                        console.log("Dragging:", square.color);
                    if(piecediv.draggable){
                        draggedPiece=piecediv;
                        piecediv.classList.add('dragging');
                        piecediv.classList.add('draggable');
                     
                       
                        sourceSquare={row:rowIndex,col:squareIndex};
                        e.dataTransfer.setData('text/plain',"");

                    }
                })
                piecediv.addEventListener('dragend',(e)=>{
                    piecediv.classList.remove('dragging');
                    piecediv.classList.remove('draggable');
                    draggedPiece=null;
                    sourceSquare=null;

                })
                squareDiv.appendChild(piecediv);
            }
            squareDiv.addEventListener('dragover',(e)=>{
                e.preventDefault();

            })
            squareDiv.addEventListener('drop',(e)=>{
                e.preventDefault();
                if(draggedPiece){
                    let row=parseInt(squareDiv.dataset.row);
                    let col=parseInt(squareDiv.dataset.col);
                  
                    const targetSquare={row:row,col:col};
                    console.log(
    "player:",
    playerRole,
    "source:",
    sourceSquare,
    "target:",
    targetSquare
);
                    handleMove(sourceSquare,targetSquare);
                }
                 
              
            })
            board.appendChild(squareDiv);
        })
    })
    if(playerRole=='b'){
        board.classList.add('rotate');
    }
    else{
        board.classList.remove('rotate');
    }
}

const getPieceAtSquare = (piece) => {
    const unicodePieces = {
        w: {
            p: "♙",
            r: "♖",
            n: "♘",
            b: "♗",
            q: "♕",
            k: "♔",
        },
        b: {
            p: "♟",
            r: "♜",
            n: "♞",
            b: "♝",
            q: "♛",
            k: "♚",
        },
    };

    return unicodePieces[piece.color][piece.type];
};
const handleMove=(source,target)=>{
    const move={
        from: String.fromCharCode(97+source.col)+ (8-source.row),
        to: String.fromCharCode(97+target.col)+ (8-target.row),
        promotion:'q'
    }
    

    socket.emit('move',move);
}


// socket.on("roomFull", () => {
  

//     showScreen(roomFullScreen);
// });

