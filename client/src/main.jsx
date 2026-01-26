import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {createBrowserRouter, createRoutesFromElements, Route, RouterProvider} from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import Dashboard from './components/Dashboard'
import AddExpense from './components/AddExpense'
import GroupChat from './components/GroupChat'
import MyActivity from './components/MyActivity'
import WelcomePlaceholder from './components/WelcomePlaceholder'
import GroupPage from './components/GroupPage'
import { AppContextProvider } from './context/AuthContext' 
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/">
      
        <Route index element={<App />} />

        <Route path="dashboard" element={<Dashboard />}>
          
          <Route index element={<WelcomePlaceholder />} />
          
          <Route path=":groupId" element={<GroupPage />} />
          {/* inside add expense there will be conditional rendering, manual or image upload, 
          according to which conditional page will be rendered */}
          <Route path=':groupId/add_expense' element={<AddExpense/>}/>
          <Route path=':groupId/group_chat' element={<GroupChat/>}/>

        </Route>

        <Route path='my-activity' element={<MyActivity/>}/>
      </Route>        
    )
);


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <AppContextProvider>
        <RouterProvider router={router}/>
      </AppContextProvider>
    </ClerkProvider>
  </StrictMode>,
)
