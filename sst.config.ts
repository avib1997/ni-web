// sst.config.ts
// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'ni-web',
      removal: input?.stage === 'prod' ? 'retain' : 'remove',
      protect: ['prod'].includes(input?.stage),
      home: 'aws',
      providers: {
        aws: {
          profile: 'ni',
          region: 'eu-west-1'
        }
      }
    }
  },
  async run() {
    const annTable = new sst.aws.Dynamo('AnnouncementsTable', {
      fields: { id: 'string' },
      primaryIndex: { hashKey: 'id' }
    })

    const configTable = new sst.aws.Dynamo('ConfigTable', {
      fields: { pk: 'string', sk: 'string' },
      primaryIndex: { hashKey: 'pk', rangeKey: 'sk' }
    })

    const prayersTable = new sst.aws.Dynamo('PrayersTable', {
      fields: { id: 'string' },
      primaryIndex: { hashKey: 'id' }
    })

    const REGION = 'eu-west-1'

    const assets = new sst.aws.Bucket('NiWebUploadsBucket', {
      cors: {
        allowMethods: ['PUT', 'GET', 'HEAD'],
        allowOrigins: ['*'],
        allowHeaders: ['*'],
        exposeHeaders: ['ETag']
      },
      public: true
    })

    const DirCode = new sst.Secret('DirCode')

    const AdminPin1 = new sst.Secret('AdminPin1')
    const AdminPin2 = new sst.Secret('AdminPin2')
    const AdminPin3 = new sst.Secret('AdminPin3')

    const publicBase = assets.name.apply((name) => `https://${name}.s3.${REGION}.amazonaws.com`)

    new sst.aws.Nextjs('MyWeb', {
      domain:
        $app.stage === 'prod'
          ? {
              name: 'netivot-israel.org',
              aliases: ['www.netivot-israel.org']
            }
          : undefined,
      environment: {
        ANNOUNCEMENTS_TABLE: annTable.name,
        CONFIG_TABLE: configTable.name,
        PRAYERS_TABLE: prayersTable.name,
        BUCKET_NAME: assets.name,
        ASSETS_PUBLIC_BASE: publicBase,
        DIR_CODE: DirCode.value,
        ADMIN_PIN_1: AdminPin1.value,
        ADMIN_PIN_2: AdminPin2.value,
        ADMIN_PIN_3: AdminPin3.value,
        NEXT_PUBLIC_EQUALWEB_SITEKEY: 'adb47dd686a38608661076b23526940d'
      },
      link: [DirCode, AdminPin1, AdminPin2, AdminPin3],
      permissions: [
        {
          effect: 'allow',
          actions: ['dynamodb:*'],
          resources: [annTable.arn, configTable.arn, prayersTable.arn]
        },
        {
          effect: 'allow',
          actions: ['s3:PutObject', 's3:GetObject'],
          resources: [assets.arn.apply((arn) => `${arn}/*`)]
        }
      ]
    })
  }
})
