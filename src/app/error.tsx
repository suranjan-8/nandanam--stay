"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){return <main id="main" className="page-container py-20"><h1 className="text-4xl">Something went wrong.</h1><Button className="mt-6" onClick={reset}>Try again</Button></main>}
