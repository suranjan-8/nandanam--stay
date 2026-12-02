"use client";
import {createContext,useContext,useState} from "react";
import {createDemoServices,type DemoServices} from "@/services";
const DemoContext=createContext<DemoServices|null>(null);
export function DemoProvider({children}:{children:React.ReactNode}){const [services]=useState(createDemoServices);return <DemoContext.Provider value={services}>{children}</DemoContext.Provider>}
export function useDemoServices(){const services=useContext(DemoContext);if(!services)throw new Error("DemoProvider missing");return services;}
