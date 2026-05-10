const { error } = require('console');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { callbackify } = require('util');

const app = express();

const PORT = 3000;

const server = http.createServer(app);

const io = new Server(server,{
    cors:{
        origin:"*"
    }
})
const rooms = {};
io.on('connection',(socket) => {
    console.log("connected",`socket id : ${socket.id}`)

    socket.on('create-new-room',(data,callback) => {
        
        const {roomId, username} = data;
        console.log(roomId,username);

        if(rooms[roomId]){
            // return callback({error:true,msg:'Room already exists'})
            return;
        }

        rooms[roomId] = {
            users: []
        }

        rooms[roomId].users.push({
            id:socket.id,
            username
        })  

        socket.join(roomId);

        // callback({success:true,roomId});
    });

    socket.on('join-room',({roomId,username},callback) => {
        console.log("joinroom triggerred")
        if(!rooms[roomId]){
            // return callback({error:true,msg:'Room does not exist'})
            console.log('Room does not exist');
            return;
        }
        else if(rooms.length >=4){
            console.log('Room full');
            return;
        }
        rooms[roomId].users.push({
            id:socket.id,
            username
        })
        const existingUsers = rooms[roomId].users.map(user => user);

        socket.emit('existing-users',existingUsers);
        socket.join(roomId);
        socket.to(roomId).emit('conn-prepare',{userId:socket.id , username})

        console.log(`User ${username} joined the room`)
        socket.to(roomId).emit('user-joined',username);

        // callback({success:true})


    })
    socket.on('conn-signal',({userId,signaldata}) => {
        socket.to(userId).emit('conn-signal',{
            userId: socket.id,
            signaldata
        })
    })
    // socket.on('conn-init',({userId}) =>{
    //     socket.to(userId).emit('conn-init',{userId:socket.id})
    // })

});

server.listen(PORT,()=>{
    console.log(`server is running on localhost:${PORT}`)
})