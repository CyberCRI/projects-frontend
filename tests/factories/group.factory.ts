import type {
  PeopleGroupModel,
  TranslatedPeopleGroupModel,
  GroupModel,
  GroupModelInput,
} from 'shared-projects-frontend/models'
import { BaseTranslatedLocationModelFactory } from './location.factory'
import { TranslatedTagFactory } from '~~/tests/factories/tag.factory'
import { OrganizationOutputFactory } from './organization.factory'
import { createFactory } from 'faker-create-factory'
import { ImageFactory } from './image.factory'
import BaseFactory from './base.factory'

export const groupFactory = createFactory<GroupModel>((faker) => ({
  ...BaseFactory.generate(),
  id: faker.datatype.number(),
  name: faker.datatype.string(),
  permissions: [],
  users: [],
}))

export const groupInputFactory = createFactory<GroupModelInput>(() => ({
  user_ids: [],
}))

export const peopleGroupFactory = createFactory<PeopleGroupModel>((faker) => ({
  ...BaseFactory.generate(),
  id: faker.datatype.number(),
  slug: faker.name.title(),
  name: faker.name.title(),
  description: faker.lorem.text(100),
  short_description: faker.lorem.text(20),
  email: faker.internet.email(),
  type: faker.datatype.string(),
  header_image: ImageFactory.generate(),
  publication_status: faker.datatype.string(),
  organization: OrganizationOutputFactory.generate(),
  children: [],
  locations: [],
  modules: {
    members: 0,
    featured_projects: 0,
    publications: 0,
    conferences: 0,
    subgroups: 0,
    similars: 0,
    locations: 0,
    gallery: 0,
    news: 0,
    event: 0,
  },
  sdgs: [],
  tags: [],
  hierarchy: null,
}))

export const groupTranslatedFactory = createFactory<TranslatedPeopleGroupModel>((faker) => ({
  ...peopleGroupFactory.generate(),
  tags: TranslatedTagFactory.generateMany(3),
  locations: BaseTranslatedLocationModelFactory.generateMany(3),
  $t: {
    name: faker.name.title(),
    description: faker.lorem.text(100),
    short_description: faker.lorem.text(20),
  },
  structure: null,
}))
