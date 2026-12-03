"use client";
import { useMutation, useQuery } from '@apollo/client/react';
import { useAtom } from 'jotai';
import { useCallback } from 'react';
import { CLIENT_PORTAL_USER_LOGIN_WITH_CREDENTIALS, CLIENT_PORTAL_USER_REGISTER, CLIENT_PORTAL_USER_FORGOT_PASSWORD, CLIENT_PORTAL_USER_RESET_PASSWORD } from '@/graphql/auth/mutations';
import { CLIENT_PORTAL_CURRENT_USER } from '@/graphql/auth/queries/currentUser';
import { currentUserAtom } from '@/store/auth.store';
export function useCurrentUser(){const {data,loading,error,refetch}=useQuery(CLIENT_PORTAL_CURRENT_USER,{fetchPolicy:'network-only'});return{currentUser:(data as any)?.clientPortalCurrentUser||null,loading,error,refetch,triggerRefetchUser:()=>refetch()}}
export function useLogin(){const [m,{loading,error}]=useMutation(CLIENT_PORTAL_USER_LOGIN_WITH_CREDENTIALS);const {triggerRefetchUser}=useCurrentUser();const login=useCallback(async(input:{email:string;password:string})=>{const {data}=await m({variables:input});const raw=(data as any)?.clientPortalUserLoginWithCredentials;const token=typeof raw==='string'?raw:raw?.token;const refreshToken=raw?.refreshToken;if(token){sessionStorage.setItem('token',token);localStorage.setItem('token',token);if(refreshToken)sessionStorage.setItem('refreshToken',refreshToken);await triggerRefetchUser();const r=sessionStorage.getItem('redirectAfterLogin');window.location.href=r||'/';if(r)sessionStorage.removeItem('redirectAfterLogin');return{success:true,token}}return{success:false}},[m,triggerRefetchUser]);return{login,loading,error}}
export function useRegister(){const[m,{loading,error}]=useMutation(CLIENT_PORTAL_USER_REGISTER);const register=useCallback(async(input:any)=>{const{data}=await m({variables:{...input,userType:'customer'}});return{success:!!(data as any)?.clientPortalUserRegister,user:(data as any)?.clientPortalUserRegister}},[m]);return{register,loading,error}}
export function useLogout(){const[,setUser]=useAtom(currentUserAtom);return{logout:()=>{sessionStorage.removeItem('token');localStorage.removeItem('token');sessionStorage.removeItem('refreshToken');setUser(null);window.location.href='/'}}}
export function useForgotPassword(){const[m,{loading,error}]=useMutation(CLIENT_PORTAL_USER_FORGOT_PASSWORD);return{forgotPassword:(input:any)=>m({variables:input}),loading,error}}
export function useResetPassword(){const[m,{loading,error}]=useMutation(CLIENT_PORTAL_USER_RESET_PASSWORD);return{resetPassword:(input:any)=>m({variables:input}),loading,error}}
