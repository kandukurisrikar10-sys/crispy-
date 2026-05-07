import './style.css';
import { renderSetupPage } from './pages/SetupPage.js';
import { renderExamPage } from './pages/ExamPage.js';
import { renderResultPage } from './pages/ResultPage.js';

// AI Mock Test Engine - Main Entry Point

// Simple Router
const Router = {
  currentPage: 'setup',

  navigate(page) {
    this.currentPage = page;
    this.render();
  },

  render() {
    switch (this.currentPage) {
      case 'setup':
        renderSetupPage(() => Router.navigate('exam'));
        break;
      case 'exam':
        renderExamPage(() => Router.navigate('result'));
        break;
      case 'result':
        renderResultPage(() => Router.navigate('setup'));
        break;
      default:
        renderSetupPage(() => Router.navigate('exam'));
    }
  }
};

// Initialize the application
Router.render();
