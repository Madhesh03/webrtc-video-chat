import { io } from "socket.io-client";
import Peer from "simple-peer";
// const URL = 'http://localhost:3000';
const URL = 'https://webrtc-video-chat-qo3a.onrender.com';


export const socket = io(URL)

