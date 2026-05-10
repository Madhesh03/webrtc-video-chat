import { useNavigate } from "react-router-dom"

export default function Home(){
    const navigate = useNavigate();
    return(
        <div className="home-buttons">
            <button onClick={() => navigate('/createroom')}>Create Room</button>
            <button onClick={() => navigate('/joinroom')}>Join Room</button>
        </div>
    )
}