import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { setRoomData } from "../redux/roomSlice";
import { useNavigate } from "react-router-dom";
import { socket } from "../socket";
import Peer from "simple-peer"


export default function JoinRoom () {
    const [roomId,setRoomId] = useState("")
    const [name,setName] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch(setRoomData({
            roomId:roomId,
            username:name,
            isHost: false
        }));
    
        navigate(`/room/${roomId}`);

    }
    return(
        <div className="page-center">
            <form onSubmit={handleSubmit}>
                <label htmlFor="name">Name</label>
                <input type="text" name="name" value={name} onChange={(e) => setName(e.target.value)} required/>
                <label htmlFor="roomId">Room Id</label>
                <input type="text" name="roomId" value={roomId} onChange={(e)=>setRoomId(e.target.value)} required/>
                <button type="submit">Join Room</button>
            </form>
        </div>
    )
}