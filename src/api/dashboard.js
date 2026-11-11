import api from './axious';

export const getProductQueries = () => {
    return api.get('products/queries');
};

export const getCategories = () => {
    return api.get('categories');
};
