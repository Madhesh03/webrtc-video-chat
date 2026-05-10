import { useState } from "react"
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from "react-router-dom";
import { setRoomData } from "../redux/roomSlice";
import {v4 as uuidv4} from "uuid"
import { socket } from "../socket";
import Peer from "simple-peer"

export default function CreateRoom(){
    const [name,setName] = useState('')
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const onsubmit = (e) => {
        e.preventDefault();
        const roomId = uuidv4();

        dispatch(setRoomData({
            roomId:roomId,
            username:name,
            isHost:true
        }))
        
        const data = {
            roomId:roomId,
            username:name
        }
        socket.emit('create-new-room',data)

        navigate(`/room/${roomId}`);

        
    }
    return(
        <div className="page-center">
            <form onSubmit={onsubmit}>
                <label htmlFor="name">Name</label>
                <input type="text" name="name" value={name} onChange={(e) => setName(e.target.value)} required/>
                <button>Create Room</button>
            </form>
            
        </div>
    )
}