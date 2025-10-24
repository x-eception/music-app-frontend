import axios from 'axios';

// const API_BASE_URL = 'https://dbd18b5f2c26.ngrok-free.app';
const API_BASE_URL = 'https://music-app-six-dun.vercel.app'; 


export const searchSongs = async (query) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/result/?query=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error searching songs:', error);
    throw error;
  }
};

export const getSongById = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/song/get/?id=${id}`);
    return response.data;
  } catch (error) {
    console.error('Error getting song:', error);
    throw error;
  }
};

export const getPlaylist = async (query) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/playlist/?query=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error getting playlist:', error);
    throw error;
  }
};

export const getAlbum = async (query) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/album/?query=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error getting album:', error);
    throw error;
  }
};

export const getLyrics = async (query) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/lyrics/?query=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error getting lyrics:', error);
    throw error;
  }
};

export const searchWithLyrics = async (query) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/result/?query=${encodeURIComponent(query)}&lyrics=true`);
    return response.data;
  } catch (error) {
    console.error('Error searching with lyrics:', error);
    throw error;
  }
};