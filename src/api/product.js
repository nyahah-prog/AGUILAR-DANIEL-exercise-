import api from './axious';

export const getProducts = () => {
    return api.get('/products');
};

export const getProduct = () => {
    return api.get(`api/v1/products/'`);
};
