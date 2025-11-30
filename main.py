from fastapi import FastAPI, WebSocket
from fastapi.responses import HTMLResponse
import json
from fastapi.staticfiles import StaticFiles



app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")



counter = 0


clients = []


@app.get("/")
async def home():
    with open("static/index.html", "r") as f :
        html_content = f.read()   
    
    return HTMLResponse(html_content)


@app.post("/increment")
async def increment():
    
    global counter
    counter += 1
    return {"counter": counter}


@app.post("/decrement")
async def decrement():
    
    global counter
    counter -= 1
    return {"counter": counter}

@app.get("/value")
async def get_value():
    
    return {"counter": counter}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    
    global counter
    await websocket.accept()
    clients.append(websocket)

    try:
        while True:
            
            action = await websocket.receive_text()

            if action == "inc":
                counter += 1
            elif action == "dec":
                counter -= 1

            
            data = json.dumps({"counter": counter})

            
            for client in clients:
                await client.send_text(data)

    except Exception:
        
        clients.remove(websocket)
