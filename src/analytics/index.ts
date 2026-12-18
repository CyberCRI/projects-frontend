import projectMessage from './project-message.analytics'
import attachmentLink from './attachment-link.analytic'
import attachmentFile from './attachment-file.analytic'
import linkedProject from './linked-project.analytic'
import announcement from './announcement.analytic'
import instruction from './instruction.analytic'
import mentorship from './mentorship.analytic'
import location from './location.analytic'
import comment from './comment.analytics'
import project from './project.analytic'
import profile from './profile.analytic'
import chatbot from './chatbot.analytic'
import * as analytics from './analytics'
import footer from './footer.analytic'
import follow from './follow.analytic'
import group from './group.analytic'
import event from './event.analytic'
import page from './page.analytic'
import news from './news.analytic'
import goal from './goal.analytic'
import auth from './auth.analytic'
import app from './app.analytic'
import blog from './blog'

export default {
  ...analytics,
  project,
  goal,
  page,
  announcement,
  footer,
  follow,
  location,
  comment,
  projectMessage,
  blog,
  attachmentFile,
  attachmentLink,
  linkedProject,
  chatbot,
  auth,
  group,
  news,
  event,
  instruction,
  profile,
  mentorship,
  app,
}
