import React from 'react';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {Artwork,Asset,names} from './assets';

export function Motion({name,frames,lead=0}:{name:Asset,frames:number,lead?:number}){
  const frame=useCurrentFrame();
  return <Artwork name={name} t={(frame-lead)/Math.max(1,frames-1)}/>;
}
export const shot=120;
export function Showcase(){
  const frame=useCurrentFrame();
  return <Artwork name={names[Math.floor(frame/shot)]} t={(frame%shot)/(shot-1)}/>;
}
export function Single({name}:{name:Asset}){
  const {durationInFrames}=useVideoConfig();
  return <Motion name={name} frames={durationInFrames}/>;
}
