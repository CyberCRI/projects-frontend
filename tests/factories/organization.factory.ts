import { createFactory } from 'faker-create-factory'

import type {
  OrganizationModel,
  OrganizationOutput,
  OrganizationPatchInput,
} from 'shared-projects-frontend/models'
import OrganizationDirectoryFactory from './organization-directory.factory'
import { ImageFactory } from './image.factory'
import BaseFactory from './base.factory'
import TagFactory from './tag.factory'
import FaqFactory from './faq.factory'

export const OrganizationFactory = createFactory<OrganizationModel>((faker) => ({
  ...BaseFactory.generate(),
  id: faker.datatype.number(),
  background_color: faker.datatype.string(),
  banner_image: ImageFactory.generate(),
  code: faker.lorem.slug(2).toUpperCase(),
  contact_email: faker.internet.email(),
  dashboard_title: faker.lorem.sentence(),
  dashboard_subtitle: faker.lorem.sentence(),
  language: 'fr',
  languages: ['fr', 'en'],
  logo_image: ImageFactory.generate(),
  main_org_logo_visibility: faker.datatype.boolean(),
  is_logo_visible_on_parent_dashboard: faker.datatype.boolean(),
  name: faker.datatype.string(),
  website_url: faker.internet.url(),
  faq: FaqFactory.generate(),
  tags: TagFactory.generateMany(2),
  children: [],
  default_skills_tags: [],
  enabled_projects_tag_classifications: [], // TODO: define this type
  enabled_skills_tag_classifications: [], // TODO: define this type
  terms_and_conditions: null,
  auto_translate_content: false,
  description: '',
  chat_button_text: '',
  onboarding_enabled: false,
  enable_ia: true,
  modules: {
    projects: 0,
    groups: 0,
    announcements: 0,
    events: 0,
    news: 0,
    instructions: 0,
    structures: 0,
    users: 0,
    researchers: 0,
    files: 0,
    categories: 0,
  },
}))

export const OrganizationOutputFactory = createFactory<OrganizationOutput>((faker) => ({
  ...OrganizationFactory.generate(),
  faq: FaqFactory.generate(),
  organization_directory: OrganizationDirectoryFactory.generate(),
  tags: TagFactory.generateMany(2),
  children: [],
  chat_url: faker.internet.url(),
  google_sync_enabled: false,
}))

export const OrganizationPatchInputFactory = createFactory<OrganizationPatchInput>(() => ({
  ...OrganizationFactory.generate(),
  tags: TagFactory.generateMany(2).map((tag) => tag.id),
}))
