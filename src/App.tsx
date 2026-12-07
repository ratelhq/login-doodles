import LoginBackground from './LoginBackground'
import LoginCard from './LoginCard'

export default function App() {
  return (
    <>
      <div className="min-[820px]:hidden"><LoginBackground /></div>
      <LoginCard />
    </>
  )
}
