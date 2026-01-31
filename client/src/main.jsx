import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {createBrowserRouter, createRoutesFromElements, Route, RouterProvider} from 'react-router-dom'
import { ClerkProvider, SignIn } from '@clerk/clerk-react'
import Dashboard from './components/Dashboard'
import AddExpense from './pages/AddExpense'
import GroupChat from './pages/GroupChat'
import MyActivity from './components/MyActivity'
// import WelcomePlaceholder from './components/WelcomePlaceholder'
import GroupPage from './pages/GroupPage'
import { AppContextProvider } from './context/AuthContext' 
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import WelcomeScreen from './pages/WelcRightPage'
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/">
      
        <Route index element={<App />} />

        <Route path='sign-in' element={<SignInPage/>}/>
        <Route path='sign-up' element={<SignUpPage/>}/>
        <Route path="dashboard" element={<Dashboard />}>
          
          <Route index element={<WelcomeScreen />} />
          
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
