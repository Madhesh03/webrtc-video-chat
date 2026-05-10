import { io } from "socket.io-client";
import Peer from "simple-peer";
const URL = 'http://localhost:3000';

export const socket = io(URL)

