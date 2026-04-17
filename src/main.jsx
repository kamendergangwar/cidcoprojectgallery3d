import React from 'react'
import ReactDOM from 'react-dom/client'
import { Router } from 'wouter'
import App from './App'
import { projects } from './data/projects'
import './index.css'

const renderProjects = projects.filter((project) => project.renderUrl)
const images = renderProjects.map((project) => ({
  ...project,
  projectId: project.id,
  id: project.sceneId,
  title: project.name,
  subtitle: project.sector,
  url: project.renderUrl,
}))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <App images={images} />
    </Router>
  </React.StrictMode>,
)
