import { Header } from '../components/Header';
import './NotFoundErrorPage.css'

export function NotFoundErrorPage({ cart }) {
    return (
        <>
            <title>404: Page not found</title>

            <Header cart={cart} />

            <div className='not-found-error-page'>Page not found</div>
        </>
    );
}