import {initializeTestEnvironment,assertSucceeds,assertFails} from '@firebase/rules-unit-testing';
import {doc,collection,getDoc,getDocs,setDoc,updateDoc,serverTimestamp,Timestamp,writeBatch} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const env=await initializeTestEnvironment({projectId:'demo-posttracker-security',firestore:{rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const time=Math.floor(Date.now()/1000)-30;
const email='galandeharish2015@gmail.com';
const id='00000000-0000-4000-8000-000000000001';
const profile=(email)=>({email,name:'Test',firstLogin:1,lastLogin:1});
const token=(email,auth_time)=>({email,email_verified:true,auth_time,firebase:{sign_in_provider:'google.com',identities:{}}});
const db=(uid,mail,at=time)=>env.authenticatedContext(uid,token(mail,at)).firestore();
const user=db('alice','alice@example.com'),other=db('bob','bob@example.com'),admin=db('admin',email);
const ref=(d,...path)=>doc(d,...path);
const post={clientId:'c1',clientName:'Test',date:'2026-12-12',type:'Post'};
const session=(at=time)=>({authTime:at,sessionId:id});
async function check(label,fn){await fn();console.log('PASS '+label);}
try{
 await env.clearFirestore();
 await env.withSecurityRulesDisabled(async c=>{
  const d=c.firestore();
  await setDoc(ref(d,'users','alice'),profile('alice@example.com'));
  await setDoc(ref(d,'users','bob'),profile('bob@example.com'));
  await setDoc(ref(d,'activeSessions','alice'),session());
  await setDoc(ref(d,'activeSessions','bob'),session());
  await setDoc(ref(d,'users','alice','posts','p1'),post);
 });
 await check('anonymous denied',()=>assertFails(getDoc(ref(env.unauthenticatedContext().firestore(),'users','alice'))));
 await check('own active data allowed',()=>assertSucceeds(getDoc(ref(user,'users','alice','posts','p1'))));
 await check('cross-user data denied',()=>assertFails(getDoc(ref(other,'users','alice','posts','p1'))));
 await check('nonadmin cannot list profiles',()=>assertFails(getDocs(collection(user,'users'))));
 await check('nonadmin cannot create admin session',()=>assertFails(setDoc(ref(user,'adminSessions','alice'),session())));
 await check('admin without admin session denied',()=>assertFails(getDocs(collection(admin,'users'))));
 await check('admin can claim separate session',()=>assertSucceeds(setDoc(ref(admin,'adminSessions','admin'),session())));
 await check('admin can list profiles',()=>assertSucceeds(getDocs(collection(admin,'users'))));
 await check('admin cannot read other private posts',()=>assertFails(getDoc(ref(admin,'users','alice','posts','p1'))));
 await check('user cannot set disabled or revocation',()=>assertFails(updateDoc(ref(user,'users','alice'),{disabled:true,revokedAt:serverTimestamp()})));
 await check('malformed post denied',()=>assertFails(setDoc(ref(user,'users','alice','posts','bad'),{...post,type:'Bad'})));
 await check('valid post allowed',()=>assertSucceeds(setDoc(ref(user,'users','alice','posts','p2'),post)));
 await check('same-second takeover denied',()=>assertFails(setDoc(ref(user,'activeSessions','alice'),{...session(),sessionId:'00000000-0000-4000-8000-000000000002'})));
 const newer=db('alice','alice@example.com',time+1);
 await check('newer user session allowed',()=>assertSucceeds(setDoc(ref(newer,'activeSessions','alice'),session(time+1))));
 await check('old user token denied',()=>assertFails(getDoc(ref(user,'users','alice','posts','p1'))));
 await check('admin disables user',()=>assertSucceeds(updateDoc(ref(admin,'users','alice'),{disabled:true,revokedAt:serverTimestamp()})));
 await check('disabled user denied',()=>assertFails(getDoc(ref(newer,'users','alice','posts','p1'))));
 await check('admin enables user',()=>assertSucceeds(updateDoc(ref(admin,'users','alice'),{disabled:false,revokedAt:serverTimestamp()})));
 await check('reenable does not revive old token',()=>assertFails(getDoc(ref(newer,'users','alice','posts','p1'))));
 await check('old token cannot claim new session after reenable',()=>assertFails(setDoc(ref(db('alice','alice@example.com',time+2),'activeSessions','alice'),session(time+2))));
 // Synthetic future auth timestamp to model a fresh sign-in after the server timestamp, emulator only.
 const freshTime=Math.floor(Date.now()/1000)+10, fresh=db('alice','alice@example.com',freshTime);
 await check('fresh login after reenable allowed',()=>assertSucceeds(setDoc(ref(fresh,'activeSessions','alice'),session(freshTime))));
 await check('explicit session close allowed',()=>assertSucceeds(updateDoc(ref(fresh,'activeSessions','alice'),{closed:true})));
 await check('closed user token denied',()=>assertFails(getDoc(ref(fresh,'users','alice','posts','p1'))));
 const newAdmin=db('admin',email,time+1);
 await check('new admin session allowed',()=>assertSucceeds(setDoc(ref(newAdmin,'adminSessions','admin'),session(time+1))));
 await check('old admin token denied',()=>assertFails(getDocs(collection(admin,'users'))));
 await check('new admin token allowed',()=>assertSucceeds(getDocs(collection(newAdmin,'users'))));
 await check('new user atomic registration',async()=>{const c=db('charlie','charlie@example.com');const b=writeBatch(c);b.set(ref(c,'users','charlie'),profile('charlie@example.com'));b.set(ref(c,'activeSessions','charlie'),session());await assertSucceeds(b.commit());});
}finally{await env.cleanup();}
