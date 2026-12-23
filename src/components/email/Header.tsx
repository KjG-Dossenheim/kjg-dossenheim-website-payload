import { Section, Row, Column, Img, Link } from 'react-email'
import { getServerSideURL } from '@/utilities/core/getURL'

const MailHeader = () => {
  const siteUrl = getServerSideURL()

  return (
    <Section className="bg-primary px-[32px] py-[40px]">
      <Row>
        <Column align="center">
          <Link href={siteUrl}>
            <Img
              alt="KjG Dossenheim Logo"
              height="41"
              src={`${siteUrl}/email/kjg-wortmarke-white.svg`}
              width="180"
            />
          </Link>
        </Column>
      </Row>
      <Row className="mt-[40px]">
        <Column align="center">
          <table>
            <tr>
              <td className="px-[8px]">
                <Link className="text-white [text-decoration:none]" href={`${siteUrl}/about`}>
                  Über uns
                </Link>
              </td>
              <td className="px-[8px]">
                <Link className="text-white [text-decoration:none]" href={`${siteUrl}/blog`}>
                  Blog
                </Link>
              </td>
              <td className="px-[8px]">
                <Link className="text-white [text-decoration:none]" href={`${siteUrl}/team`}>
                  Team
                </Link>
              </td>
              <td className="px-[8px]">
                <Link className="text-white [text-decoration:none]" href={`${siteUrl}/aktionen`}>
                  Aktionen
                </Link>
              </td>
            </tr>
          </table>
        </Column>
      </Row>
    </Section>
  )
}

export default MailHeader
