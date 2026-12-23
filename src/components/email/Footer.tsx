import { Section, Img, Text, Link } from 'react-email'
import { getServerSideURL } from '@/utilities/core/getURL'

const MailFooter = () => (
  <Section className="bg-primary px-[32px] py-[40px] text-center">
    <table className="w-full">
      <tr className="w-full">
        <td align="center">
          <Img
            alt="KjG Dossenheim Logo"
            height="56"
            src={`${getServerSideURL()}/email/kjg-bildmarke-white.svg`}
            width="56"
          />
        </td>
      </tr>
      <tr className="w-full">
        <td align="center">
          <Text className="my-[8px] text-[16px] leading-[24px] font-semibold text-white">
            {process.env.NEXT_PUBLIC_SITE_NAME || 'KjG Dossenheim'}
          </Text>
        </td>
      </tr>
      <tr>
        <td align="center">
          <table
            align="center"
            cellPadding="0"
            cellSpacing="0"
            role="presentation"
            style={{ margin: '12px auto' }}
          >
            <tr>
              <td style={{ padding: '0 8px' }}>
                <Link href="https://www.facebook.com/kjg.dossenheim/">
                  <Img
                    alt="Facebook"
                    height="32"
                    src="https://cdn.simpleicons.org/facebook/ffffff"
                    width="32"
                  />
                </Link>
              </td>
              <td style={{ padding: '0 8px' }}>
                <Link href="https://www.instagram.com/kjg.dossenheim/">
                  <Img
                    alt="Instagram"
                    height="32"
                    src="https://cdn.simpleicons.org/instagram/ffffff"
                    width="32"
                  />
                </Link>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td align="center">
          <Text className="my-[8px] text-[16px] leading-[24px] font-semibold text-white">
            Anne Frank Straße 22, 69221 Dossenheim
          </Text>
          <Text className="mt-[4px] mb-0 text-[16px] leading-[24px] font-semibold text-white">
            info@kjg-dossenheim.org
          </Text>
        </td>
      </tr>
    </table>
  </Section>
)

export default MailFooter
