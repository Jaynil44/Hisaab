import {createServer} from 'http'
import {Server} from 'socket.io'
import express from 'express'
import Message from '../models/Message.js';
import Group from '../models/Group.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors:{
        origin : ["http://localhost:5173"]
    }
});

const fetchGroups = async (userId) => {
    const userGroups = await Group.find({
        members : userId
    }, "_id");
    return userGroups.map(group => group._id.toString());
}

//NOTE : if time then later on i will add the typing indicator in chats (that 3 dots whatsapp adds)

io.on('connection', (socket)=>{
    console.log('user connected : ', socket.id);

    //when joined i will emit its userId
    socket.on('joined', async (userId) => {
        try {
            console.log('user joined : ', userId);
            const userGroups = await fetchGroups(userId);
            for(let i=0; i<userGroups.length; i++){
                await socket.join(userGroups[i]);
            }
        } catch (error) {
            // console.log('having error : => ', error.message);
            socket.emit("joining_error", { error: "Error while joining" });
        }
    })

    socket.on('send_message', async ({groupId, senderId, message}) => {
        console.log('message response : => ', {groupId, senderId, message});
        try {
            const chatMessage = await Message.create({
                groupId, 
                senderId,
                content : message
            })
            // console.log("message sent : => ", chatMessage);
            socket.to(groupId).emit('receive_message', chatMessage);
        } catch (error) {
            // console.log('having error : => ' error.message);
            socket.emit("sending_failed", { error: "Could not send" });
        }
    })
})

export {app, httpServer, io};