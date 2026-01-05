class Controller{
    constructor(CanvasWidth, CanvasHeight,SessionId,context){
        this.CanvasWidth = CanvasWidth;
        this.CanvasHeight = CanvasHeight;
        this.context = context;
        this.DataHandler = new Data(CanvasWidth,CanvasHeight);
        this.PaintHandler = new Painter(context,this.DataHandler.MatrixRows,this.DataHandler.MatrixCols);
        this.ScoreHandler = new ScoreCard(this.DataHandler.FirstPlayer,this.DataHandler.SecondPlayer,this.DataHandler.FirstPlayerScore,this.DataHandler.SecondPlayerScore,this.DataHandler.PlayerTurn);
    }

    Run(){
        this.render();
    }

    render(){
        this.context.clearRect(0,0,this.DataHandler.CanvasWidth,this.DataHandler.CanvasHeight);
        let matrix = this.DataHandler.Matrix;
        let state = 'empty'
        for(let row = 0; row < this.DataHandler.MatrixCols;row++){
            for(let col =0;col < this.DataHandler.MatrixRows;col++){
                this.PaintHandler.drawPoint(...(this.DataHandler.MatrixtoPixel(row,col)),'release');
                if(this.DataHandler.GetPointState('bottom',row,col)){
                    this.PaintHandler.drawline(...(this.DataHandler.MatrixtoPixel(row,col)),...(this.DataHandler.MatrixtoPixel(row,col+1)));
                }
                if(this.DataHandler.GetPointState('right',row,col)){
                    this.PaintHandler.drawline(...(this.DataHandler.MatrixtoPixel(row,col)),...(this.DataHandler.MatrixtoPixel(row+1,col)));
                }
                if(this.DataHandler.GetPointState('house',row,col)){
                    if(this.DataHandler.GetPointState('houseowner',row,col)){
                        state = 'player2';
                    }else{
                        state = 'player1';
                    }
                    this.PaintHandler.drawHouse(...(this.DataHandler.MatrixtoPixel(row,col)),...(this.DataHandler.MatrixtoPixel(row+1,col+1)),state);
                }
            }
        }

        if(this.DataHandler.PointSelectBool){
            this.PaintHandler.drawPoint(...(this.DataHandler.MatrixtoPixel(...(this.DataHandler.PointSelected))),'hold')
        }
    }

    clickHandler(x,y){
        let points = this.DataHandler.PixeltoMatrix(x,y);
        if(!points)return;
        if(this.DataHandler.housefullCheck(...points)) return;

        if(!this.DataHandler.PointSelectBool){
            this.DataHandler.PointSelectBool = true;
            this.DataHandler.PointSelected = [points[0],points[1]];
            
        }else{
            let direction = this.DataHandler.getDirection(...(this.DataHandler.PointSelected),points[0],points[1]);
            if(direction){
                this.DataHandler.SetPointState(direction[0],...(this.DataHandler.PointSelected));
                this.DataHandler.SetPointState(direction[1],...points);
                this.DataHandler.PointSelectBool = false;
                if(!this.DataHandler.houseCheck(...(this.DataHandler.PointSelected),points[0],points[1])){

                    this.DataHandler.PlayerTurn = !this.DataHandler.PlayerTurn;
                    this.ScoreHandler.changeturn(this.DataHandler.PlayerTurn);

                }
                this.ScoreHandler.updatescore(this.DataHandler.FirstPlayerScore,this.DataHandler.SecondPlayerScore);
            }else{
                this.DataHandler.PointSelectBool = false;
            }
        }
        this.render();
    }
}

class Data{
    constructor(CanvasWidth,CanvasHeight){
        this.CanvasWidth = CanvasWidth;
        this.CanvasHeight = CanvasHeight;
        this.FirstPlayer = prompt("Enter First Player Name","Player1");
        this.SecondPlayer = prompt("Enter Second Player Name","Player2");
        this.FirstPlayerScore = 0;
        this.SecondPlayerScore = 0;
        this.PointSelectBool = false;
        this.PointSelected = [0,0];
        this.GapBwPoints = 40;
        this.XaxisStart = 10;
        this.YaxisStart = 10;
        this.PlayerTurn = false;
        this.MatrixRows = Math.floor(((CanvasHeight - 20)/40) +1);
        this.MatrixCols = Math.floor(((CanvasWidth - 20)/40) +1);
        this.Matrix = Array.from({length : this.MatrixCols +1},()=> Array.from({length:this.MatrixRows +1},()=> 0));
    }

    houseCheck(x,y,x2,y2,direction){
        let matrix = [];
        matrix.push([x,y]);
        matrix.push([x,y-1]);
        matrix.push([x+1,y-1]);
        matrix.push([x+1,y]);
        matrix.push([x+1,y+1]);
        matrix.push([x,y+1]);
        matrix.push([x-1,y+1]);
        matrix.push([x-1,y]);
        matrix.push([x-1,y-1]);
        //second half
        matrix.push([x2,y2]);
        matrix.push([x2,y2-1]);
        matrix.push([x2+1,y2-1]);
        matrix.push([x2+1,y2]);
        matrix.push([x2+1,y2+1]);
        matrix.push([x2,y2+1]);
        matrix.push([x2-1,y2+1]);
        matrix.push([x2-1,y2]);
        matrix.push([x2-1,y2-1]);
        let houseflag = false;

        for(let row of matrix){
            if(this.house(...row)){
                this.SetPointState('house',...row);
                houseflag = true;
                if(this.PlayerTurn){
                    this.SetPointState('houseowner',...row)
                    this.SecondPlayerScore = this.SecondPlayerScore+1;
                }else{
                    this.FirstPlayerScore = this.FirstPlayerScore+1;
                }

            }
        }
        return houseflag;

    }

    house(x,y){
        if(!this.validpoint(x,y))return false;
        if(this.GetPointState('house',x,y))return false;
        if(!this.GetPointState('right',x,y)) return false;
        if(!this.validpoint(x+1,y))return false;
        if(!this.GetPointState('bottom',x+1,y)) return false;
        if(!this.validpoint(x+1,y+1))return false;
        if(!this.GetPointState('left',x+1,y+1)) return false;
        if(!this.validpoint(x,y+1))return false;
        if(!this.GetPointState('top',x,y+1)) return false;
        return true;
    }

    housefullCheck(x,y){
        if(this.GetPointState('right',x,y) && this.GetPointState('left',x,y) && this.GetPointState('top',x,y) && this.GetPointState('bottom',x,y))return true;

        return false;
    }

    getDirection(x,y,x2,y2){
        if(x+1 == x2 & y == y2){
            return ['right','left'];
        }
        if(x-1 == x2 & y == y2){
            return ['left','right'];
        }
        if(x == x2 & y+1 == y2){
            return ['bottom','top'];
        }
        if(x == x2 & y -1== y2){
            return ['top','bottom'];
        }

        return false;
    }

    validpoint(x, y){
        if(x<0 || x>this.MatrixCols || y<0||y>this.MatrixRows)return false;
        
        return true;
    }

    MatrixtoPixel(x,y){
        if (!this.validpoint(x,y))return false;
        return [((x*this.GapBwPoints)+ this.XaxisStart), ((y*this.GapBwPoints)+this.YaxisStart)];
    }

    PixeltoMatrix(xpix,ypix){
        let d = [Math.round((xpix-this.XaxisStart)/this.GapBwPoints),Math.round((ypix - this.YaxisStart)/this.GapBwPoints)];
        if(!this.validpoint(d[0],d[1]))return false;
        return d;
    }

    GetPointState(tag,x,y){
        switch (tag){
            case 'top' :
                return this.Matrix[x][y] & 4;
            case 'right' :
                return this.Matrix[x][y] & 2;
            case 'bottom' :
                return this.Matrix[x][y] & 8;
            case 'left' :
                return this.Matrix[x][y] & 1;
            case 'house':
                return this.Matrix[x][y] & 16;
            case 'houseowner' :
                return this.Matrix[x][y] & 32;
            case 'housefull' :
                return this.Matrix[x][y] & 64;
            default :
            return false;
        }

        return false;
    }

    SetPointState(tag,x,y){
        switch(tag){
            case 'top':
                this.Matrix[x][y] = this.Matrix[x][y] | 4;
                break;
            case 'right':
                this.Matrix[x][y] = this.Matrix[x][y] | 2;
                break;
            case 'bottom' :
                this.Matrix[x][y] = this.Matrix[x][y] | 8;
                break;
            case 'left' :
                this.Matrix[x][y] = this.Matrix[x][y] | 1;
                break;
            case 'house' :
                this.Matrix[x][y] = this.Matrix[x][y] | 16;
                break;
            case 'houseowner' :
                this.Matrix[x][y] = this.Matrix[x][y] | 32;
                break;
            case 'housefull' :
                this.Matrix[x][y] = this.Matrix[x][y] | 64;
                break;
            default :
            return false;
        } 
        return true;
    }


    UnsetPointState(tag,x,y){
        switch(tag){
            case 'top':
                this.Matrix[x][y] = this.Matrix[x][y] ^ 4;
                break;
            case 'right':
                this.Matrix[x][y] = this.Matrix[x][y] ^ 2;
                break;
            case 'bottom' :
                this.Matrix[x][y] = this.Matrix[x][y] ^ 8;
                break;
            case 'left' :
                this.Matrix[x][y] = this.Matrix[x][y] ^ 1;
                break;
            case 'house' :
                this.Matrix[x][y] = this.Matrix[x][y] ^ 16;
                break;
            case 'houseowner' :
                this.Matrix[x][y] = this.Matrix[x][y] ^ 32;
                break;
            case 'housefull' :
                this.Matrix[x][y] = this.Matrix[x][y] ^ 64;
                break;
            default :
            return false;
        } 
        return true;
    }    
}

class Painter{
    constructor(context,height,width){
        
        this.context = context;
    }
    color(tag){
        switch (tag){
            case 'player1':
                return '#bb0055';
            case 'player2':
                return '#00ff55';
            case 'line' :
                return '#222222';
            case 'hold' :
                return '#ff0000';
            case 'release' :
                return '#00ff00';
        }
        return false;
    }
    drawPoint(xpix, ypix,tag){
        this.context.beginPath();
        this.context.fillStyle = this.color(tag);
        this.context.beginPath();
        this.context.arc(xpix,ypix,5,0,2*Math.PI);
        this.context.fill();
    }

    drawline(xpix,ypix,x2pix,y2pix){
        this.context.beginPath();
        this.context.moveTo(xpix,ypix);
        this.context.lineTo(x2pix,y2pix);
        this.context.lineWidth = 4;
        this.context.strokeStyle = this.color('line');
        this.context.lineCap = 'round';
        this.context.stroke();
    }

    drawHouse(xpix,ypix,x2pix ,y2pix,tag){
        this.context.fillStyle = this.color(tag);
        this.context.fillRect(xpix,ypix,x2pix - xpix,y2pix - ypix);
    }
}

class ScoreCard{
    constructor(firstplayername,secondplayername, firstplayerscore, secondplayerscore,turn){
        this.FirstNameElement = document.querySelector(".names > .player1");
        this.SecondNameElement = document.querySelector(".names > .player2");
        this.FirstScoreElement = document.querySelector(".scores > .player1");
        this.SecondScoreElement = document.querySelector(".scores > .player2");
        this.turn = document.querySelector(".scores > .turn");
        this.firstplayername = firstplayername;
        this.secondplayername = secondplayername;
        this.FirstNameElement.textContent = this.firstplayername;
        this.SecondNameElement.textContent = this.secondplayername;
        this.FirstScoreElement.textContent = String(firstplayerscore);
        this.SecondScoreElement.textContent = String(secondplayerscore);
        if(!turn){
            this.turn.textContent = firstplayername;
        }else{
            this.turn.textContent = secondplayername;
        }
    }

    updatescore(first,second){
        this.FirstScoreElement.textContent = String(first);
        this.SecondScoreElement.textContent = String(second);
    }
    changeturn(bool){
        if(!bool){
            this.turn.textContent = this.firstplayername;
        }else{
            this.turn.textContent = this.secondplayername;
        }
    }

}




let Canvas = document.querySelector('canvas');
let App = new Controller(Canvas.width,Canvas.height,'123123',Canvas.getContext('2d'));
document.addEventListener('click' ,(e) =>{
    const rect = Canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    App.clickHandler(x,y);
})
App.Run();