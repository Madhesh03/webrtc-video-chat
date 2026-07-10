import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    roomId : null,
    username : "",
    isHost: false,
}
const roomSlice = createSlice({
    name:"room",

    initialState,
    
    reducers: {
        setRoomData: (state,action) => {
            const {username, isHost} = action.payload;

            state.roomId = action.payload.roomId;
            state.username = username;
            state.isHost = isHost;
        },
        
    }

})

export const { setRoomData } = roomSlice.actions;
export default roomSlice.reducer;