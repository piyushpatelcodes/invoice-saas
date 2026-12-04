"use client"
import { useEffect } from 'react';
import { Toaster, toast } from '@yusufceng1z/ding-react';



export function ToastProvider() {
  useEffect(() => {
    toast.configure({ sound: true, volume: 0.5, theme: 'dark', 
 });
  }, []);
  return <Toaster position="top-center" />;
  
}

