// Node.js built-in modules
import path from 'path'
import { fileURLToPath } from 'url'

// External packages
import sharp from 'sharp'
import { buildConfig } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { payloadEnhancedSidebar } from '@veiag/payload-enhanced-sidebar'
import {
  BoldFeature,
  lexicalEditor,
  UnderlineFeature,
  OrderedListFeature,
  UnorderedListFeature,
  LinkFeature,
  ItalicFeature,
  InlineToolbarFeature,
  FixedToolbarFeature,
  StrikethroughFeature,
  InlineCodeFeature,
  ParagraphFeature,
  HeadingFeature,
  SubscriptFeature,
  SuperscriptFeature,
  BlockquoteFeature,
  HorizontalRuleFeature,
  IndentFeature,
  ChecklistFeature,
  AlignFeature,
  TextStateFeature,
  // defaultColors,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { de } from '@payloadcms/translations/languages/de'

// Relative imports - collections
import { Users } from './collections/users'
import { Media } from './collections/media'
import { Team } from './collections/team'
import { TeamBilder } from './collections/teamBilder'
import { Jahresplan } from './collections/jahresplan'
import { blogPosts } from './collections/blogPost'
import { blogCategory } from './collections/blogCategory'
import { membershipApplication } from './collections/membershipApplication'
import { Songs } from './collections/songs'
import { Feedback } from './collections/feedback'
import { TannenbaumMeldung } from './collections/tannenbaumMeldung'
import { sommerfreizeitEvents } from './collections/sommerfreizeit/sommerfreizeitEvents'

// Relative imports - globals
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { Rechtliches } from './globals/Rechtliches'
import { Startseite } from './globals/Startseite'
import { About } from './globals/About'
import { Adventsmarkt } from './globals/aktionen/Adventsmarkt'
import { Martinsumzug } from './globals/aktionen/Martinsumzug'
import { Tannenbaumaktion } from './globals/aktionen/Tannenbaumaktion'
import { aktion72Stunden } from './globals/aktionen/72stunden'
import { sommerfreizeitSettings } from './globals/sommerfreizeit/sommerfreizeitSettings'

// Relative imports - jobs (tasks)
import { sendTannenbaumMeldungEmailsJob } from './jobs/tasks/tannenbaumaktion/sendTannenbaumMeldungEmails'
import { sendTannenbaumMeldungWhatsappJob } from './jobs/tasks/tannenbaumaktion/sendTannenbaumMeldungWhatsapp'
import { sendKontaktAdminEmailJob } from './jobs/tasks/forms/sendKontaktAdminEmail'
import { sendKontaktConfirmationEmailJob } from './jobs/tasks/forms/sendKontaktConfirmationEmail'
import { sendMembershipApplicationAdminEmailJob } from './jobs/tasks/forms/sendMembershipApplicationAdminEmail'
import { sendMembershipApplicationConfirmationEmailJob } from './jobs/tasks/forms/sendMembershipApplicationConfirmationEmail'

// Relative imports - jobs (workflows)
import { tannenbaumMeldungWorkflow } from './jobs/workflows/tannenbaumMeldung'
import { kontaktWorkflow } from './jobs/workflows/kontakt'
import { membershipApplicationWorkflow } from './jobs/workflows/membershipApplication'
import { JOBS_QUEUE } from './jobs/queue'

import { getServerSideURL } from './utilities/core/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    autoRefresh: true,
    meta: {
      titleSuffix: process.env.NEXT_PUBLIC_SITE_NAME,
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    timezones: {
      defaultTimezone: process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE ?? 'Etc/UTC',
    },
    dateFormat: 'dd.MM.yyyy',
    components: {
      graphics: {
        Logo: '@/graphics/Logo',
        Icon: '@/graphics/Icon',
      },
      beforeNavLinks: [
        '@/components/admin/beforeNavLinks/NavLogo',
      ],
      settingsMenu: ['@/components/admin/settingsMenu/MySettingsMenu'],
      views: {
        settings: {
          path: '/settings',
          Component: '@/components/admin/views/SettingsView',
        },
      },
    },
  },
  collections: [
    Jahresplan,
    sommerfreizeitEvents,
    blogPosts,
    blogCategory,
    Team,
    TeamBilder,
    Users,
    Media,
    membershipApplication,
    Feedback,
    TannenbaumMeldung,
    Songs,
  ],
  globals: [
    Startseite,
    Adventsmarkt,
    Martinsumzug,
    Tannenbaumaktion,
    aktion72Stunden,
    About,
    Header,
    Footer,
    Rechtliches,
    sommerfreizeitSettings,
  ],
  editor: lexicalEditor({
    features: [
      BoldFeature(),
      UnderlineFeature(),
      OrderedListFeature(),
      UnorderedListFeature(),
      LinkFeature(
        {
          enabledCollections: ['blogPosts'],
        }
      ),
      ItalicFeature(),
      InlineToolbarFeature(),
      UnderlineFeature(),
      StrikethroughFeature(),
      SubscriptFeature(),
      SuperscriptFeature(),
      InlineCodeFeature(),
      ParagraphFeature(),
      HeadingFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),
      IndentFeature(),
      ChecklistFeature(),
      AlignFeature(),
      TextStateFeature({
        state: {
          color: {
            galaxy: { label: 'Galaxy', css: { background: 'linear-gradient(to right, #0000ff, #ff0000)', color: 'white' } },
          },
        },
      }),
      FixedToolbarFeature(),
      UploadFeature(),
    ]
  }),
  i18n: {
    supportedLanguages: { de },
  },
  secret: process.env.PAYLOAD_SECRET || '',
  cors: {
    origins: [getServerSideURL(), 'http://localhost:8081'],
    headers: ['x-custom-header'],
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  jobs: {
    tasks: [
      sendTannenbaumMeldungEmailsJob,
      sendTannenbaumMeldungWhatsappJob,
      sendKontaktAdminEmailJob,
      sendKontaktConfirmationEmailJob,
      sendMembershipApplicationAdminEmailJob,
      sendMembershipApplicationConfirmationEmailJob,
    ],
    workflows: [
      tannenbaumMeldungWorkflow,
      kontaktWorkflow,
      membershipApplicationWorkflow,
    ],
    jobsCollectionOverrides: ({ defaultJobsCollection }) => {
      if (!defaultJobsCollection.admin) {
        defaultJobsCollection.admin = {}
      }

      defaultJobsCollection.admin.hidden = false
      defaultJobsCollection.access = {
        ...defaultJobsCollection.access,
        read: ({ req: { user } }) => !!user && user.collection === 'users',
        create: ({ req: { user } }) => !!user && user.collection === 'users',
        update: ({ req: { user } }) => !!user && user.collection === 'users',
        delete: ({ req: { user } }) => !!user && user.collection === 'users',
      }
      return defaultJobsCollection
    },
    autoRun: [
      {
        cron: '* * * * *', // every minute
        limit: 100,
        queue: JOBS_QUEUE,
      },
    ],
  },
  sharp,
  email: nodemailerAdapter({
    defaultFromAddress: 'info@kjg-dossenheim.org',
    defaultFromName: process.env.NEXT_PUBLIC_SITE_NAME || 'KjG',
    // Nodemailer transportOptions
    transportOptions: {
      host: process.env.SMTP_HOST,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    },
  }),
  plugins: [
    seoPlugin({
      uploadsCollection: 'media',
      tabbedUI: true,
      generateURL: ({ doc }) =>
        `${getServerSideURL()}/${doc.title?.toLocaleLowerCase() || ''}`,
      generateTitle: ({ doc }) => `${doc.title || ''}`,
      generateImage: ({ doc }) => `${getServerSideURL()}/api/og/?title=${encodeURIComponent(doc.title || '')}`
    }),
    formBuilderPlugin({
      formOverrides: {
        slug: 'forms',
        labels: {
          singular: 'Formular',
          plural: 'Formulare',
        },
        access: {
          read: ({ req: { user } }) => !!user && user.collection === 'users',
          create: ({ req: { user } }) => !!user && user.collection === 'users',
          update: ({ req: { user } }) => !!user && user.collection === 'users',
          delete: ({ req: { user } }) => !!user && user.collection === 'users',
        },
      },
      formSubmissionOverrides: {
        access: {
          read: ({ req: { user } }) => !!user && user.collection === 'users',
          create: () => true,
          update: ({ req: { user } }) => !!user && user.collection === 'users',
          delete: ({ req: { user } }) => !!user && user.collection === 'users',
        },
      },
    }),
    s3Storage({
      collections: {
        media: true,
        teambilder: {
          prefix: 'teambilder',
        },
      },
      bucket: process.env.S3_BUCKET_NAME || '',
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        region: 'auto',
        endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        // ... Other S3 configuration
      },
    }),
    payloadEnhancedSidebar({
      tabs: [
        {
          id: 'dashboard',
          type: 'link',
          href: '/',
          icon: 'House',
          label: "Dashboard",
        },
        {
          id: 'sommerfreizeit',
          type: 'tab',
          icon: 'Sun',
          label: 'Sommerfreizeit',
          customItems: [
            {
              slug: 'sommerfreizeitEvents',
              href: '/collections/sommerfreizeitEvents',
              label: 'Freizeiten',
            },
          ],
        },
      ],
      disabled: true,
    }),
  ],
})
